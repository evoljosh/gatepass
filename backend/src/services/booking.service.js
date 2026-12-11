import Booking from "../models/booking.model.js";
import Event from "../models/event.model.js";
import AppError from "../utils/AppError.js";

const checkQuantity = (value) => {
  const qty = Number(value);
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
    throw new AppError("Quantity must be a whole number between 1 and 10", 400);
  }
  return qty;
};

// Takes tickets atomically so two people cannot buy the last ticket together
const reserveTickets = async (eventId, qty) => {
  const event = await Event.findOneAndUpdate(
    { _id: eventId, availableTickets: { $gte: qty }, date: { $gte: new Date() } },
    { $inc: { availableTickets: -qty } },
    { new: true }
  );
  if (event) return event;

  const existing = await Event.findById(eventId);
  if (!existing) throw new AppError("Event not found", 404);
  if (existing.date < new Date()) throw new AppError("This event has already taken place", 400);
  throw new AppError(`Only ${existing.availableTickets} ticket(s) left`, 400);
};

const releaseTickets = (eventId, qty) =>
  Event.findByIdAndUpdate(eventId, { $inc: { availableTickets: qty } });

// Customers see their own bookings, admins can open any
const findAllowed = async (id, user) => {
  const booking = await Booking.findById(id);
  if (!booking) throw new AppError("Booking not found", 404);
  if (user.role !== "admin" && booking.user.toString() !== user._id.toString()) {
    throw new AppError("Forbidden: this is not your booking", 403);
  }
  return booking;
};

const EVENT_FIELDS = "title date venue price";

export const createBooking = async (userId, { eventId, quantity }) => {
  if (!eventId) throw new AppError("eventId is required", 400);
  const qty = checkQuantity(quantity);

  const event = await reserveTickets(eventId, qty);
  try {
    const booking = await Booking.create({
      user: userId,
      event: eventId,
      quantity: qty,
      pricePerTicket: event.price,
      totalPrice: event.price * qty,
    });
    return booking.populate("event", EVENT_FIELDS);
  } catch (err) {
    await releaseTickets(eventId, qty); // undo if saving failed
    throw err;
  }
};

export const myBookings = (userId) =>
  Booking.find({ user: userId }).populate("event", EVENT_FIELDS).sort({ createdAt: -1 });

export const allBookings = async (query) => {
  const page = Math.max(parseInt(query.page) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit) || 10, 1), 50);

  const [bookings, total] = await Promise.all([
    Booking.find()
      .populate("user", "name email")
      .populate("event", EVENT_FIELDS)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Booking.countDocuments(),
  ]);
  return { bookings, page, pages: Math.ceil(total / limit), total };
};

export const getBooking = async (id, user) => {
  const booking = await findAllowed(id, user);
  return booking.populate("event", EVENT_FIELDS);
};

// Change the number of tickets on a booking
export const updateBooking = async (id, user, quantity) => {
  const booking = await findAllowed(id, user);
  const qty = checkQuantity(quantity);
  const delta = qty - booking.quantity;

  if (delta > 0) await reserveTickets(booking.event, delta);
  else if (delta < 0) await releaseTickets(booking.event, -delta);

  booking.quantity = qty;
  booking.totalPrice = booking.pricePerTicket * qty;
  await booking.save();
  return booking.populate("event", EVENT_FIELDS);
};

// Cancel: tickets go back on sale
export const cancelBooking = async (id, user) => {
  const booking = await findAllowed(id, user);
  await releaseTickets(booking.event, booking.quantity);
  await booking.deleteOne();
};
