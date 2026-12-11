import * as eventService from "../services/event.service.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getEvents = asyncHandler(async (req, res) => {
  res.json(await eventService.listEvents(req.query));
});

export const getEvent = asyncHandler(async (req, res) => {
  res.json(await eventService.getEvent(req.params.id));
});

export const createEvent = asyncHandler(async (req, res) => {
  res.status(201).json(await eventService.createEvent(req.body, req.user._id));
});

export const updateEvent = asyncHandler(async (req, res) => {
  res.json(await eventService.updateEvent(req.params.id, req.body));
});

export const deleteEvent = asyncHandler(async (req, res) => {
  await eventService.deleteEvent(req.params.id);
  res.json({ message: "Event deleted successfully" });
});
