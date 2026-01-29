import sequelize from "../config/db.js";
import User from "./User.model.js";
import EventCategory from "./EventCategory.model.js";
import Event from "./Event.model.js";
import EventSeatConfig from "./EventSeatConfig.model.js";
import Seat from "./Seat.model.js";
import Booking from "./Booking.model.js";
import BookingSeat from "./BookingSeat.model.js";
import QrScanLog from "./QrScanLog.model.js";
import RazorpayWebhook from "./RazorpayWebhook.model.js";

// ============================================
// ASSOCIATIONS
// ============================================

// 1. Event Category <-> Events
EventCategory.hasMany(Event, { foreignKey: "event_category_id", onDelete: "CASCADE" });
Event.belongsTo(EventCategory, { foreignKey: "event_category_id" });

// 2. Event <-> EventSeatConfig
Event.hasOne(EventSeatConfig, { foreignKey: "event_id", onDelete: "CASCADE" });
EventSeatConfig.belongsTo(Event, { foreignKey: "event_id" });

// 3. Event <-> Seats
Event.hasMany(Seat, { foreignKey: "event_id", onDelete: "CASCADE" });
Seat.belongsTo(Event, { foreignKey: "event_id" });

// 4. User <-> Bookings
User.hasMany(Booking, { foreignKey: "user_id", onDelete: "CASCADE" });
Booking.belongsTo(User, { foreignKey: "user_id" });

// 5. Event <-> Bookings
Event.hasMany(Booking, { foreignKey: "event_id", onDelete: "CASCADE" });
Booking.belongsTo(Event, { foreignKey: "event_id" });

// 6. Booking <-> BookingSeats
Booking.hasMany(BookingSeat, { foreignKey: "booking_id", onDelete: "CASCADE" });
BookingSeat.belongsTo(Booking, { foreignKey: "booking_id" });

// 7. Seat <-> BookingSeats
Seat.hasOne(BookingSeat, { foreignKey: "seat_id", onDelete: "CASCADE" });
BookingSeat.belongsTo(Seat, { foreignKey: "seat_id" });

// 8. Booking <-> QrScanLog
Booking.hasMany(QrScanLog, { foreignKey: "booking_id", onDelete: "CASCADE" });
QrScanLog.belongsTo(Booking, { foreignKey: "booking_id" });

// 9. Guard (User) <-> QrScanLog
User.hasMany(QrScanLog, { foreignKey: "guard_id", onDelete: "CASCADE" });
QrScanLog.belongsTo(User, { foreignKey: "guard_id" });

export {
  sequelize,
  User,
  EventCategory,
  Event,
  EventSeatConfig,
  Seat,
  Booking,
  BookingSeat,
  QrScanLog,
  RazorpayWebhook,
};
