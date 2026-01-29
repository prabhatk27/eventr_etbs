import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import User from "./User.model.js";
import Event from "./Event.model.js";

const Booking = sequelize.define(
  "Booking",
  {
    booking_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "user_id",
      },
    },
    event_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Event,
        key: "event_id",
      },
    },
    total_amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    booking_status: {
      type: DataTypes.ENUM("PENDING", "CONFIRMED", "FAILED", "CANCELLED"),
      defaultValue: "PENDING",
    },
    // QR Ticket Fields
    qr_code: {
      type: DataTypes.STRING(255),
      unique: true,
    },
    qr_used: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    qr_used_at: {
      type: DataTypes.DATE,
    },
    // Payment
    razorpay_order_id: {
      type: DataTypes.STRING(100),
    },
    razorpay_payment_id: {
      type: DataTypes.STRING(100),
    },
    razorpay_signature: {
      type: DataTypes.STRING(255),
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "bookings",
    timestamps: false,
    indexes: [
      { fields: ["user_id"] },
      { fields: ["event_id"] },
      { fields: ["booking_status"] },
    ],
  }
);

export default Booking;
