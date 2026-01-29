import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Booking from "./Booking.model.js";
import Seat from "./Seat.model.js";

const BookingSeat = sequelize.define(
  "BookingSeat",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    booking_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Booking,
        key: "booking_id",
      },
    },
    seat_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: {
        model: Seat,
        key: "seat_id",
      },
    },
  },
  {
    tableName: "booking_seats",
    timestamps: false,
  }
);

export default BookingSeat;
