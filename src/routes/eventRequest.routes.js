const express = require("express");
const {
  getEventRequests,
  createEventRequest,
  updateEventRequest,
  deleteEventRequest,
} = require("../controllers/eventRequest.controller");

const router = express.Router();

router.get("/", getEventRequests);
router.post("/", createEventRequest);
router.patch("/:id", updateEventRequest);
router.delete("/:id", deleteEventRequest);

module.exports = router;
