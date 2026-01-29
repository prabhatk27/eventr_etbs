import { sequelize } from "../models/index.js";

const syncDb = async () => {
  try {
    console.log("Authenticating database connection...");
    await sequelize.authenticate();
    console.log("Database connected.");

    console.log("Synchronizing models...");
    // force: true will DROP tables and recreate them.
    // alter: true will update tables to match models.
    // user said "create db if not exists" in sql, implying fresh start or existing.
    // For development verification, 'alter: true' is safer to not lose data if any, 
    // but strict schema compliance might need 'force' if drastic changes.
    // detailed schema was provided, so we assume we want to match it.
    
    await sequelize.sync({ alter: true });
    console.log("Database synchronized successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Error synchronizing database:", error);
    process.exit(1);
  }
};

syncDb();
