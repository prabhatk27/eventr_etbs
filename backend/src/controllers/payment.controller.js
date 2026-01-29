import Razorpay from "razorpay";
import crypto from "crypto";
import sequelize from "../config/db.js";
import Booking from "../models/Booking.model.js";
import BookingSeat from "../models/BookingSeat.model.js";
import Seat from "../models/Seat.model.js";
import Event from "../models/Event.model.js";
import User from "../models/User.model.js";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

export const createOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { event_id, seat_ids } = req.body;
    const user_id = req.user.userId; // Corrected from req.user.user_id

    if (!seat_ids || seat_ids.length === 0) {
      return res.status(400).json({ message: "No seats selected" });
    }
    
    // Fetch User for prefill info
    const user = await User.findByPk(user_id);
    if (!user) {
        await transaction.rollback();
        return res.status(404).json({ message: "User not found" });
    }

    // 1. Fetch seats and validate availability
    const seats = await Seat.findAll({
      where: {
        seat_id: seat_ids,
        event_id: event_id,
      },
      lock: true, // Lock rows to prevent race conditions
      transaction,
    });

    if (seats.length !== seat_ids.length) {
      await transaction.rollback();
      return res.status(400).json({ message: "Some seats are invalid" });
    }

    const unavailableSeats = seats.filter(
      (seat) => seat.seat_status === "BOOKED" || seat.seat_status === "LOCKED"
    );

    if (unavailableSeats.length > 0) {
      await transaction.rollback();
      return res.status(400).json({
        message: "One or more seats are already booked or locked",
        unavailable_seats: unavailableSeats.map((s) => s.seat_label),
      });
    }

    // 2. Calculate Total Amount
    const totalAmount = seats.reduce(
      (sum, seat) => sum + parseFloat(seat.price),
      0
    );

    // 3. Create Razorpay Order
    const options = {
      amount: Math.round(totalAmount * 100), // amount in smallest currency unit (paise)
      currency: "INR",
      receipt: `receipt_booking_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    if (!order) {
      await transaction.rollback();
      return res.status(500).json({ message: "Error working with Payment Gateway" });
    }

    // 4. Create Booking (PENDING)
    const booking = await Booking.create(
      {
        user_id,
        event_id,
        total_amount: totalAmount,
        booking_status: "PENDING",
        razorpay_order_id: order.id,
      },
      { transaction }
    );

    // 5. Create BookingSeats and Temporarily Lock the seats
    const bookingSeatsData = seat_ids.map((seatId) => ({
      booking_id: booking.booking_id,
      seat_id: seatId,
    }));

    await BookingSeat.bulkCreate(bookingSeatsData, { transaction });

    // Update Seat Status to LOCKED
    await Seat.update(
      { seat_status: "LOCKED" },
      { where: { seat_id: seat_ids }, transaction }
    );

    await transaction.commit();

    res.status(200).json({
      order_id: order.id,
      amount: totalAmount,
      currency: "INR",
      key_id: process.env.RAZORPAY_KEY_ID,
      booking_id: booking.booking_id,
      user_name: user.full_name,
      user_email: user.email,
      user_contact: user.phone,
    });
  } catch (error) {
    if (transaction) await transaction.rollback();
    console.error("Create Order Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const verifyPayment = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      booking_id,
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Payment Successful
      const booking = await Booking.findOne({
        where: { booking_id },
        transaction,
      });

      if (!booking) {
        await transaction.rollback();
        return res.status(404).json({ message: "Booking not found" });
      }

      booking.booking_status = "CONFIRMED";
      booking.razorpay_payment_id = razorpay_payment_id;
      booking.razorpay_signature = razorpay_signature;
      booking.qr_code = `EVT-${booking.event_id}-${booking.booking_id}-${Date.now()}`; // Simple QR generation logic
      await booking.save({ transaction });

      // Update Seats to BOOKED
      // We need to find the seats associated with this booking
      const bookingSeats = await BookingSeat.findAll({
        where: { booking_id },
        transaction,
      });
      const seatIds = bookingSeats.map((bs) => bs.seat_id);

      await Seat.update(
        { seat_status: "BOOKED", lock_expires_at: null },
        { where: { seat_id: seatIds }, transaction }
      );

      await transaction.commit();

      res.status(200).json({
        message: "Payment verified successfully",
        booking_id: booking.booking_id,
      });
    } else {
      // Payment Failed
      // We should probably mark booking as FAILED and release seats.
      // For now just error out.
      
      // Update booking to FAILED? Or just leave it pending to allow retry?
      // Usually if signature mismatch, it's a serious error or attack.
      await transaction.rollback();
      res.status(400).json({ message: "Invalid Signature" });
    }
  } catch (error) {
    await transaction.rollback();
    console.error("Verify Payment Error:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
