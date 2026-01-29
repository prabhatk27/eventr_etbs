import express from "express";
import { completeProfile, getProfile, getUserBookings } from "../controllers/user.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/profile", requireAuth, getProfile);
router.post("/complete-profile", requireAuth, completeProfile);
router.get("/bookings", requireAuth, getUserBookings);

export default router;
