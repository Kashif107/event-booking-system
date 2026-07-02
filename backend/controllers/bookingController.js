const asyncHandler = require("express-async-handler");
const Event = require("../models/Event");
const Booking = require("../models/Booking");
const generateQR = require("../utils/generateQR");

// @desc    Create a booking (pending, awaiting payment)
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
  const { eventId, tierName, quantity } = req.body;

  const event = await Event.findById(eventId);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  const tier = event.ticketTiers.find((t) => t.name === tierName);
  if (!tier) {
    res.status(400);
    throw new Error("Invalid ticket tier");
  }

  const available = tier.quantity - tier.sold;
  if (available < quantity) {
    res.status(400);
    throw new Error(`Only ${available} tickets left for ${tierName}`);
  }

  const booking = await Booking.create({
    event: event._id,
    user: req.user._id,
    tierName: tier.name,
    quantity,
    unitPrice: tier.price,
    totalAmount: tier.price * quantity,
    status: "pending",
    paymentStatus: "unpaid",
  });

  res.status(201).json({ success: true, booking });
});

// @desc    Confirm booking after payment success + generate QR ticket
// @route   POST /api/bookings/:id/confirm
// @access  Private
const confirmBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized");
  }
  if (booking.paymentStatus !== "paid") {
    res.status(400);
    throw new Error("Payment not completed for this booking");
  }

  // Reserve stock
  const event = await Event.findById(booking.event);
  const tier = event.ticketTiers.find((t) => t.name === booking.tierName);
  tier.sold += booking.quantity;
  await event.save();

  const qrPayload = {
    bookingRef: booking.bookingRef,
    eventId: event._id.toString(),
    userId: req.user._id.toString(),
    tierName: booking.tierName,
    quantity: booking.quantity,
  };

  booking.qrCode = await generateQR(qrPayload);
  booking.status = "confirmed";
  await booking.save();

  res.json({ success: true, booking });
});

// @desc    Get logged-in user's bookings
// @route   GET /api/bookings/mine
// @access  Private
const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("event", "title startDate venue coverImage")
    .sort({ createdAt: -1 });
  res.json({ success: true, bookings });
});

// @desc    Cancel a booking
// @route   PUT /api/bookings/:id/cancel
// @access  Private
const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized");
  }

  if (booking.status === "confirmed") {
    const event = await Event.findById(booking.event);
    const tier = event.ticketTiers.find((t) => t.name === booking.tierName);
    if (tier) tier.sold = Math.max(0, tier.sold - booking.quantity);
    await event.save();
  }

  booking.status = "cancelled";
  await booking.save();

  res.json({ success: true, booking });
});

// @desc    Check-in a ticket by scanning QR payload
// @route   POST /api/bookings/checkin
// @access  Private/Organizer
const checkInBooking = asyncHandler(async (req, res) => {
  const { bookingRef } = req.body;

  const booking = await Booking.findOne({ bookingRef }).populate("event").populate("user", "name email");
  if (!booking) {
    res.status(404);
    throw new Error("Invalid QR code / booking not found");
  }

  if (booking.event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to check in for this event");
  }

  if (booking.status !== "confirmed") {
    res.status(400);
    throw new Error("Booking is not confirmed / paid");
  }

  if (booking.checkIn.isCheckedIn) {
    return res.status(200).json({
      success: true,
      alreadyCheckedIn: true,
      message: `Ticket already checked in at ${booking.checkIn.checkedInAt}`,
      booking,
    });
  }

  booking.checkIn.isCheckedIn = true;
  booking.checkIn.checkedInAt = new Date();
  await booking.save();

  res.json({ success: true, alreadyCheckedIn: false, message: "Check-in successful", booking });
});

module.exports = { createBooking, confirmBooking, getMyBookings, cancelBooking, checkInBooking };
