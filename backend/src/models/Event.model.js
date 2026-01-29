import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import EventCategory from "./EventCategory.model.js";

const Event = sequelize.define(
  "Event",
  {
    event_id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    title: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
    organized_by: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    language: {
      type: DataTypes.STRING(50),
      allowNull: false,
    },
    total_duration_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    event_category_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: EventCategory,
        key: "event_category_id",
      },
    },
    venue: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING(100),
    },
    event_start_datetime: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    event_end_datetime: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING(255),
    },
    gallery: {
      type: DataTypes.JSON,
    },
    cast: {
      type: DataTypes.JSON,
    },
    event_status: {
      type: DataTypes.ENUM("ACTIVE", "CANCELLED", "COMPLETED"),
      defaultValue: "ACTIVE",
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "events",
    timestamps: false, // We treat created_at and updated_at manually or via default values as per schema, but Sequelize can handle them automatically if we enable timestamps: true and map them.
    // Given the schema has `ON UPDATE CURRENT_TIMESTAMP`, it might be handled by DB.
    // However, purely sequelize `timestamps: true` creates `createdAt` and `updatedAt`.
    // We will stick to the provided schema definition.
    indexes: [
      { fields: ["event_start_datetime"] },
      { fields: ["event_end_datetime"] },
      { fields: ["event_status", "event_start_datetime"] },
    ],
  }
);

// We will define associations in a central place later or here.
// For now, references are enough for DDL generation if using sync.

export default Event;
