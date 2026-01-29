import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const EventCategory = sequelize.define(
  "EventCategory",
  {
    event_category_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    event_category_name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
  },
  {
    tableName: "event_category",
    timestamps: false,
  }
);

export default EventCategory;
