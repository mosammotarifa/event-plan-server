const express = require("express");
const contentRoutes = require("./content.routes");
const testimonialRoutes = require("./testimonial.routes");
const eventRequestRoutes = require("./eventRequest.routes");
const meetingRoutes = require("./meeting.routes");
const adminRoutes = require("./admin.routes");

const router = express.Router();

router.get("/", (req, res) => {
  res.send("the server home");
});

router.use("/", contentRoutes);
router.use("/testimonials", testimonialRoutes);
router.use("/event-requests", eventRequestRoutes);
router.use("/meetings", meetingRoutes);
router.use("/admin", adminRoutes);

module.exports = router;
