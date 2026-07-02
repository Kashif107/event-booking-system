const asyncHandler = require("express-async-handler");
const Event = require("../models/Event");

// @desc    Create new event
// @route   POST /api/events
// @access  Private/Organizer
const createEvent = asyncHandler(async (req, res) => {
  const { title, description, category, coverImage, venue, startDate, endDate, ticketTiers, isOnline } = req.body;

  if (!title || !description || !venue?.city || !startDate || !endDate) {
    res.status(400);
    throw new Error("Please provide all required event fields");
  }

  const event = await Event.create({
    title,
    description,
    category,
    coverImage,
    venue,
    startDate,
    endDate,
    isOnline,
    ticketTiers: ticketTiers?.length
      ? ticketTiers
      : [{ name: "General", price: 0, quantity: 100 }],
    organizer: req.user._id,
  });

  res.status(201).json({ success: true, event });
});

// @desc    Get all published events (with search/filter/pagination)
// @route   GET /api/events
// @access  Public
const getEvents = asyncHandler(async (req, res) => {
  const { search, category, city, page = 1, limit = 9 } = req.query;

  const query = { status: "published" };
  if (search) query.title = { $regex: search, $options: "i" };
  if (category) query.category = category;
  if (city) query["venue.city"] = { $regex: city, $options: "i" };

  const skip = (Number(page) - 1) * Number(limit);

  const [events, total] = await Promise.all([
    Event.find(query).sort({ startDate: 1 }).skip(skip).limit(Number(limit)).populate("organizer", "name email"),
    Event.countDocuments(query),
  ]);

  res.json({
    success: true,
    events,
    pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
  });
});

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id).populate("organizer", "name email");
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }
  res.json({ success: true, event });
});

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private/Organizer (owner) or Admin
const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to update this event");
  }

  Object.assign(event, req.body);
  await event.save();

  res.json({ success: true, event });
});

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private/Organizer (owner) or Admin
const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    res.status(404);
    throw new Error("Event not found");
  }

  if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    res.status(403);
    throw new Error("Not authorized to delete this event");
  }

  await event.deleteOne();
  res.json({ success: true, message: "Event deleted" });
});

// @desc    Get events created by logged-in organizer
// @route   GET /api/events/mine/list
// @access  Private/Organizer
const getMyEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, events });
});

module.exports = { createEvent, getEvents, getEventById, updateEvent, deleteEvent, getMyEvents };
