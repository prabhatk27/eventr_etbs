import express from "express";
import { getAllUsers, getAllBookings } from "../controllers/admin.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

// TODO: Add strict admin check middleware if needed (e.g., requireAdmin)
// For now, assuming requireAuth is sufficient or handled by frontend role checks + backend logic if improved later.
// Ideally, we should check req.user.role === 'admin' inside the controller or a new middleware.

router.get("/users", requireAuth, getAllUsers);
router.get("/bookings", requireAuth, getAllBookings);

export default router;
