import express from "express";
import { createOrder, verifyPayment } from "../controllers/payment.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js"; // Assuming auth middleware exists

const router = express.Router();

router.post("/order", requireAuth, createOrder);
router.post("/verify", requireAuth, verifyPayment);

export default router;
