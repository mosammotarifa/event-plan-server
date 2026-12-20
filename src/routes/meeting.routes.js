const express = require("express");
const {
  getMeetings,
  getBookedSlots,
  createMeeting,
  updateMeetingStatus,
  deleteMeeting,
} = require("../controllers/meeting.controller");

const router = express.Router();

router.get("/booked-slots", getBookedSlots);
router.get("/", getMeetings);
router.post("/", createMeeting);
router.patch("/:id/status", updateMeetingStatus);
router.delete("/:id", deleteMeeting);

module.exports = router;
