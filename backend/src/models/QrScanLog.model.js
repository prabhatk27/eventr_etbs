import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import Booking from "./Booking.model.js";
import User from "./User.model.js"; // Guard is a User

const QrScanLog = sequelize.define(
  "QrScanLog",
  {
    scan_id: {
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
    guard_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: "user_id",
      },
    },
    scanned_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    status: {
      type: DataTypes.ENUM("SUCCESS", "FAILED"),
      allowNull: false,
    },
  },
  {
    tableName: "qr_scan_logs",
    timestamps: false,
  }
);

export default QrScanLog;
