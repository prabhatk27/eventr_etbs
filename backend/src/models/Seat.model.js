import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Event from "./Event.model.js";

const Seat = sequelize.define(
  "Seat",
  {
    seat_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    event_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Event,
        key: "event_id",
      },
    },
    seat_row: {
      type: DataTypes.STRING(5),
      allowNull: false,
    },
    seat_number: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    // seat_label is GENERATED ALWAYS AS (CONCAT(seat_row, seat_number)) STORED
    // We can map it but we must ensure we don't try to insert to it.
    seat_label: {
      type: DataTypes.STRING(10),
      // In Sequelize, for generated columns, we typically don't set them.
      // We can mark it as read-only or just not include it in creation attributes.
    },
    seat_type: {
      type: DataTypes.ENUM("VIP", "REGULAR", "BALCONY"),
      defaultValue: "REGULAR",
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    seat_status: {
      type: DataTypes.ENUM("AVAILABLE", "LOCKED", "BOOKED"),
      defaultValue: "AVAILABLE",
    },
    lock_expires_at: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: "seats",
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ["event_id", "seat_label"],
      },
      {
        fields: ["event_id"],
      },
      {
        fields: ["seat_status"],
      },
    ],
  }
);

export default Seat;
