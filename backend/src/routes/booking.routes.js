import { Router } from "express";
import {
  createBooking, myBookings, allBookings, getBooking, updateBooking, cancelBooking,
} from "../controllers/booking.controller.js";
import { protect, authorize } from "../middlewares/auth.middleware.js";

const router = Router();
router.use(protect); // every booking route needs a login

router.post("/", authorize("customer"), createBooking);
router.get("/my", authorize("customer"), myBookings); // must stay above "/:id"
router.get("/", authorize("admin"), allBookings);
router.get("/:id", getBooking);
router.put("/:id", updateBooking);
router.delete("/:id", cancelBooking);

export default router;
