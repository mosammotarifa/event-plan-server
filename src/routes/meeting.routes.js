const express = require("express");
const {
  getMeetings,
  createMeeting,
  deleteMeeting,
} = require("../controllers/meeting.controller");

const router = express.Router();

router.get("/", getMeetings);
router.post("/", createMeeting);
router.delete("/:id", deleteMeeting);

module.exports = router;
