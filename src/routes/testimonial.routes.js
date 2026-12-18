const express = require("express");
const {
  getTestimonials,
  createTestimonial,
} = require("../controllers/testimonial.controller");

const router = express.Router();

router.get("/", getTestimonials);
router.post("/", createTestimonial);

module.exports = router;
