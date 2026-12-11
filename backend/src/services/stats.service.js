import Event from "../models/event.model.js";
import Booking from "../models/booking.model.js";
import User from "../models/user.model.js";

// Numbers for the admin dashboard
export const getStats = async () => {
  const [totals, totalEvents, upcomingEvents, customers, recent] = await Promise.all([
    Booking.aggregate([
      {
        $group: {
          _id: null,
          bookings: { $sum: 1 },
          ticketsSold: { $sum: "$quantity" },
          revenue: { $sum: "$totalPrice" },
        },
      },
    ]),
    Event.countDocuments(),
    Event.countDocuments({ date: { $gte: new Date() } }),
    User.countDocuments({ role: "customer" }),
    Booking.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name")
      .populate("event", "title"),
  ]);

  const t = totals[0] || { bookings: 0, ticketsSold: 0, revenue: 0 };
  return {
    totalEvents,
    upcomingEvents,
    customers,
    totalBookings: t.bookings,
    ticketsSold: t.ticketsSold,
    revenue: t.revenue,
    recentBookings: recent,
  };
};
