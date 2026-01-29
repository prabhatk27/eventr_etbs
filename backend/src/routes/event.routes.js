import express from "express";
import { createEvent, generateSeats, getAllEvents, getEventById, updateEvent, deleteEvent, getAllCategories, getSeats } from "../controllers/event.controller.js";
import upload from "../middleware/upload.middleware.js";

const router = express.Router();

router.post("/", upload.single("image"), createEvent);
router.get("/", getAllEvents);
router.get("/categories", getAllCategories); // Fetch categories
router.get("/:id", getEventById); // Fetch single event
router.put("/:id", upload.single("image"), updateEvent);
router.delete("/:id", deleteEvent); // Add DELETE
router.post("/:eventId/seats", generateSeats);
router.get("/:eventId/seats", getSeats);

export default router;
