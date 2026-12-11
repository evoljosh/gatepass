import { Router } from "express";
import {
  getEvents, getEvent, createEvent, updateEvent, deleteEvent,
} from "../controllers/event.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = Router();

// Public
router.get("/", getEvents);
router.get("/:id", getEvent);

// Admin only
router.post("/", protect, authorize("admin"), createEvent);
router.put("/:id", protect, authorize("admin"), updateEvent);
router.delete("/:id", protect, authorize("admin"), deleteEvent);

export default router;
