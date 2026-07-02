const asyncHandler = require("express-async-handler");
const mongoose = require("mongoose");
const Event = require("../models/Event");
const Booking = require("../models/Booking");

// @desc    Get analytics overview for logged-in organizer
// @route   GET /api/analytics/overview
// @access  Private/Organizer
const getOrganizerOverview = asyncHandler(async (req, res) => {
  const organizerId = new mongoose.Types.ObjectId(req.user._id);

  const events = await Event.find({ organizer: organizerId });
  const eventIds = events.map((e) => e._id);

  const [revenueAgg, statusAgg, checkInAgg, bookingsPerEvent, bookingsOverTime] = await Promise.all([
    Booking.aggregate([
      { $match: { event: { $in: eventIds }, paymentStatus: "paid" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" }, totalTickets: { $sum: "$quantity" } } },
    ]),
    Booking.aggregate([
      { $match: { event: { $in: eventIds } } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Booking.aggregate([
      { $match: { event: { $in: eventIds }, status: "confirmed" } },
      { $group: { _id: "$checkIn.isCheckedIn", count: { $sum: 1 } } },
    ]),
    Booking.aggregate([
      { $match: { event: { $in: eventIds }, paymentStatus: "paid" } },
      { $group: { _id: "$event", revenue: { $sum: "$totalAmount" }, tickets: { $sum: "$quantity" } } },
      { $lookup: { from: "events", localField: "_id", foreignField: "_id", as: "event" } },
      { $unwind: "$event" },
      { $project: { eventTitle: "$event.title", revenue: 1, tickets: 1 } },
      { $sort: { revenue: -1 } },
    ]),
    Booking.aggregate([
      { $match: { event: { $in: eventIds }, paymentStatus: "paid" } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" },
          bookings: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  res.json({
    success: true,
    overview: {
      totalEvents: events.length,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
      totalTicketsSold: revenueAgg[0]?.totalTickets || 0,
      bookingStatusBreakdown: statusAgg,
      checkInBreakdown: checkInAgg,
      revenueByEvent: bookingsPerEvent,
      bookingsOverTime,
    },
  });
});

// @desc    Get analytics for a single event
// @route   GET /api/analytics/events/:id
// @access  Private/Organizer (owner)
const getEventAnalytics = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized");
  }

  const bookings = await Booking.find({ event: event._id });
  const paidBookings = bookings.filter((b) => b.paymentStatus === "paid");

  const revenue = paidBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const ticketsSold = paidBookings.reduce((sum, b) => sum + b.quantity, 0);
  const checkedIn = bookings.filter((b) => b.checkIn.isCheckedIn).length;

  const tierBreakdown = event.ticketTiers.map((t) => ({
    name: t.name,
    capacity: t.quantity,
    sold: t.sold,
    remaining: t.quantity - t.sold,
    revenue: t.sold * t.price,
  }));

  res.json({
    success: true,
    analytics: {
      eventTitle: event.title,
      revenue,
      ticketsSold,
      totalBookings: bookings.length,
      checkedIn,
      checkInRate: ticketsSold > 0 ? ((checkedIn / ticketsSold) * 100).toFixed(1) : "0.0",
      tierBreakdown,
    },
  });
});

module.exports = { getOrganizerOverview, getEventAnalytics };
