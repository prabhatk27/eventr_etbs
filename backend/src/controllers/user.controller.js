import User from "../models/User.model.js";
import Booking from "../models/Booking.model.js";
import Event from "../models/Event.model.js";
import BookingSeat from "../models/BookingSeat.model.js";
import Seat from "../models/Seat.model.js";

export const completeProfile = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      full_name,
      date_of_birth,
      language_preference,
    } = req.body;

    // Basic validation
    if (!full_name || !date_of_birth || !language_preference) {
      return res.status(400).json({
        message: "All profile fields are required",
      });
    }

    await User.update(
      {
        full_name,
        date_of_birth,
        language_preference,
      },
      {
        where: { user_id: userId },
      }
    );

    return res.status(200).json({
      message: "Profile completed successfully",
    });
  } catch (error) {
    console.error("Complete profile error:", error);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await User.findByPk(userId, {
      attributes: { exclude: ["password_hash"] },
    });

    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.userId;

    const bookings = await Booking.findAll({
      where: { user_id: userId },
      include: [
        {
          model: Event,
          attributes: ["title", "event_start_datetime", "venue", "image"],
        },
        {
          model: BookingSeat,
          include: [
            {
              model: Seat,
              attributes: ["seat_row", "seat_number", "seat_type"],
            },
          ],
        },
      ],
      order: [["created_at", "DESC"]],
    });

    res.status(200).json(bookings);
  } catch (error) {
    console.error("Get user bookings error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
