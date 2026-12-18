const { ObjectId } = require("mongodb");

/**
 * Checks whether a string is a valid MongoDB ObjectId.
 * @param {string} id
 * @returns {boolean}
 */
const isValidObjectId = (id) => ObjectId.isValid(id);

/**
 * Validates and normalizes an event request payload from req.body.
 * Returns either { error } or { data }.
 * @param {Record<string, unknown>} body
 * @returns {{ error?: string, data?: Record<string, unknown> }}
 */
const parseEventRequestPayload = (body = {}) => {
  const {
    fullName,
    email,
    phone,
    eventType,
    services,
    eventDate,
    guestCount,
    budget,
    location,
    message,
  } = body;

  if (
    !fullName ||
    !email ||
    !phone ||
    !eventType ||
    !message ||
    !Array.isArray(services) ||
    services.length === 0
  ) {
    return { error: "Please provide all required information." };
  }

  return {
    data: {
      fullName,
      email,
      phone,
      eventType,
      services,
      eventDate: eventDate || null,
      guestCount: guestCount ? Number(guestCount) : null,
      budget: budget || "Not Decided Yet",
      location: location || "",
      message,
    },
  };
};

module.exports = {
  isValidObjectId,
  parseEventRequestPayload,
};
