import * as bookingService from "../services/booking.service.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createBooking = asyncHandler(async (req, res) => {
  res.status(201).json(await bookingService.createBooking(req.user._id, req.body));
});

export const myBookings = asyncHandler(async (req, res) => {
  res.json(await bookingService.myBookings(req.user._id));
});

export const allBookings = asyncHandler(async (req, res) => {
  res.json(await bookingService.allBookings(req.query));
});

export const getBooking = asyncHandler(async (req, res) => {
  res.json(await bookingService.getBooking(req.params.id, req.user));
});

export const updateBooking = asyncHandler(async (req, res) => {
  res.json(await bookingService.updateBooking(req.params.id, req.user, req.body.quantity));
});

export const cancelBooking = asyncHandler(async (req, res) => {
  await bookingService.cancelBooking(req.params.id, req.user);
  res.json({ message: "Booking cancelled, tickets returned" });
});
