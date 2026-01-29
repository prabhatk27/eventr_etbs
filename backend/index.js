import dotenv from "dotenv";
import app from "./src/app.js";
import sequelize from "./src/config/db.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

sequelize.authenticate()
  .then(() => {
    console.log("Database connected");
    app.listen(PORT, () =>
      console.log(`Eventr backend running on port ${PORT}`)
    );
  })
  .catch(err => {
    console.error("Database connection failed:", err);
  });
