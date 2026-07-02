const express = require("express");
const router = express.Router();
const {
  createBooking,
  confirmBooking,
  getMyBookings,
  cancelBooking,
  checkInBooking,
} = require("../controllers/bookingController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.post("/", protect, createBooking);
router.get("/mine", protect, getMyBookings);
router.post("/:id/confirm", protect, confirmBooking);
router.put("/:id/cancel", protect, cancelBooking);
router.post("/checkin", protect, authorize("organizer", "admin"), checkInBooking);

module.exports = router;
