import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const RazorpayWebhook = sequelize.define(
  "RazorpayWebhook",
  {
    webhook_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    event_type: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    razorpay_order_id: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    payload: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    processed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    received_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "razorpay_webhooks",
    timestamps: false,
  }
);

export default RazorpayWebhook;
