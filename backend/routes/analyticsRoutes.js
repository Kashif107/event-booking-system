const express = require("express");
const router = express.Router();
const { getOrganizerOverview, getEventAnalytics } = require("../controllers/analyticsController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/overview", protect, authorize("organizer", "admin"), getOrganizerOverview);
router.get("/events/:id", protect, authorize("organizer", "admin"), getEventAnalytics);

module.exports = router;
