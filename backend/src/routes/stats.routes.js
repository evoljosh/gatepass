import { Router } from "express";
import { getStats } from "../controllers/stats.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = Router();
router.get("/", protect, authorize("admin"), getStats);

export default router;
