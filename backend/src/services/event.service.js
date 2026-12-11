import Event from "../models/event.model.js";
import Booking from "../models/booking.model.js";
import AppError from "../utils/AppError.js";

// Only these fields can be set by the client (stops mass-assignment)
const ALLOWED = ["title", "description", "category", "venue", "date", "price", "totalTickets"];
const pick = (obj, keys) =>
  Object.fromEntries(keys.filter((k) => obj[k] !== undefined).map((k) => [k, obj[k]]));
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const SORTS = {
  date: { date: 1 },
  "-date": { date: -1 },
  price: { price: 1 },
  "-price": { price: -1 },
};

// Search + filter + sort + pagination
export const listEvents = async (query) => {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit) || 6, 1), 50);

  const filter = {};
  if (query.search) {
    const rx = new RegExp(escapeRegex(String(query.search)), "i");
    filter.$or = [{ title: rx }, { venue: rx }];
  }
  if (query.category) filter.category = String(query.category);
  if (query.upcoming === "true") filter.date = { $gte: new Date() };
  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }

  const sort = SORTS[query.sort] || SORTS.date;

  const [events, total] = await Promise.all([
    Event.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Event.countDocuments(filter),
  ]);

  return { events, page, pages: Math.ceil(total / limit), total };
};

export const getEvent = async (id) => {
  const event = await Event.findById(id);
  if (!event) throw new AppError("Event not found", 404);
  return event;
};

export const createEvent = async (data, userId) => {
  const payload = pick(data, ALLOWED);
  payload.availableTickets = payload.totalTickets;
  payload.createdBy = userId;
  return Event.create(payload);
};

export const updateEvent = async (id, data) => {
  const event = await getEvent(id);
  const payload = pick(data, ALLOWED);

  // Changing total tickets keeps the number already sold
  if (payload.totalTickets !== undefined) {
    const sold = event.totalTickets - event.availableTickets;
    const newTotal = Number(payload.totalTickets);
    if (newTotal < sold) {
      throw new AppError(`Cannot set total below tickets already sold (${sold})`, 400);
    }
    event.availableTickets = newTotal - sold;
  }

  Object.assign(event, payload);
  await event.save();
  return event;
};

export const deleteEvent = async (id) => {
  const event = await getEvent(id);
  await Booking.deleteMany({ event: id }); // remove its bookings too
  await event.deleteOne();
};
