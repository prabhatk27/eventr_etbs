import User from "../models/User.model.js";
import Booking from "../models/Booking.model.js";
import Event from "../models/Event.model.js";
import BookingSeat from "../models/BookingSeat.model.js";
import Seat from "../models/Seat.model.js";

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password_hash"] },
      order: [["created_at", "DESC"]],
    });
    res.status(200).json(users);
  } catch (error) {
    console.error("Get all users error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.findAll({
      include: [
        {
          model: User,
          attributes: ["user_id", "full_name", "email", "phone"],
        },

        {
          model: Event,
          attributes: ["event_id", "title", "event_start_datetime", "venue"],
        },
        {
          model: BookingSeat,
          include: [
            {
              model: Seat,
              attributes: ["seat_row", "seat_number", "seat_type", "price"],
            },
          ],
        },
      ],
      order: [["created_at", "DESC"]],
    });
    res.status(200).json(bookings);
  } catch (error) {
    console.error("Get all bookings error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
