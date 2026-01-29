import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Event from "./Event.model.js";

const EventSeatConfig = sequelize.define(
  "EventSeatConfig",
  {
    config_id: {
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
    total_rows: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    seats_per_row: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    vip_rows: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    balcony_rows: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "event_seat_config",
    timestamps: false,
  }
);

export default EventSeatConfig;
