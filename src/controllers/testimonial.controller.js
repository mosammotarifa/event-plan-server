const { getCollection } = require("../config/db");

const COLLECTION_NAME = "testimonials";

/**
 * Fetches all client testimonials.
 */
const getTestimonials = async (req, res) => {
  try {
    const result = await getCollection(COLLECTION_NAME).find().toArray();
    res.send(result);
  } catch (error) {
    console.error("Failed to fetch testimonials:", error);
    res.status(500).send({ message: "Failed to fetch testimonials" });
  }
};

/**
 * Submits and stores a new client testimonial.
 */
const createTestimonial = async (req, res) => {
  try {
    const {
      clientName,
      eventType,
      rating,
      review,
      clientImage,
      eventDate,
    } = req.body || {};

    if (!clientName || !eventType || !rating || !review) {
      return res.status(400).send({
        message: "Please provide all required fields",
      });
    }

    const newTestimonial = {
      clientName,
      eventType,
      rating: Number(rating),
      review,
      clientImage: clientImage || "",
      eventDate: eventDate || "",
      isApproved: true,
      createdAt: new Date().toISOString(),
    };

    const result = await getCollection(COLLECTION_NAME).insertOne(newTestimonial);

    res.status(201).send({
      success: true,
      message: "Feedback submitted successfully",
      insertedId: result.insertedId,
    });
  } catch (error) {
    console.error("Failed to submit testimonial:", error);
    res.status(500).send({
      message: "Failed to submit feedback",
    });
  }
};

module.exports = {
  getTestimonials,
  createTestimonial,
};
