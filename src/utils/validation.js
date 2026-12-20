const { ObjectId } = require("mongodb");

const CONSULTATION_TEAMS = [
  "Team Wedding Plan",
  "Team Corporate Plan",
  "Team Special Plan",
];

const REVIEW_STATUSES = ["pending", "accepted", "rejected"];
const ACTIVE_BOOKING_STATUSES = ["pending", "accepted"];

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

/**
 * Validates and normalizes a consultation meeting booking payload.
 * @param {Record<string, unknown>} body
 * @returns {{ error?: string, data?: Record<string, unknown> }}
 */
const parseMeetingPayload = (body = {}) => {
  const {
    fullName,
    email,
    phone,
    consultationTeam,
    meetingType,
    date,
    time,
    eventType,
    guests,
    preferredServices,
    message,
  } = body;

  if (!fullName || !email || !phone || !consultationTeam || !date || !time) {
    return {
      error:
        "Please provide your contact details, consultation team, date, and time.",
    };
  }

  if (!CONSULTATION_TEAMS.includes(consultationTeam)) {
    return {
      error: `Invalid consultation team. Choose one of: ${CONSULTATION_TEAMS.join(", ")}.`,
    };
  }

  return {
    data: {
      fullName: String(fullName).trim(),
      email: String(email).trim(),
      phone: String(phone).trim(),
      consultationTeam,
      meetingType: meetingType || "online",
      date: String(date).trim(),
      time: String(time).trim(),
      eventType: eventType || "General Consultation",
      guests: guests ? Number(guests) : null,
      preferredServices: Array.isArray(preferredServices)
        ? preferredServices
        : [],
      message: message ? String(message).trim() : "",
    },
  };
};

/**
 * Validates and normalizes an event portfolio creation payload (admin only).
 * @param {Record<string, unknown>} body
 * @returns {{ error?: string, data?: Record<string, unknown> }}
 */
const parseEventPayload = (body = {}) => {
  const {
    title,
    category,
    location,
    eventDate,
    guestCount,
    image,
    description,
    highlights,
    gallery,
    planningProcess,
  } = body;

  if (!title || !category || !description) {
    return {
      error: "Please provide event title, category, and description.",
    };
  }

  const slugBase = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return {
    data: {
      eventId: `${slugBase || "event"}-${Date.now()}`,
      title: String(title).trim(),
      category: String(category).trim(),
      location: location ? String(location).trim() : "",
      eventDate: eventDate ? String(eventDate).trim() : "",
      guestCount: guestCount ? Number(guestCount) : null,
      image: image ? String(image).trim() : "/event-plan-banner.png",
      description: String(description).trim(),
      highlights: Array.isArray(highlights) ? highlights.filter(Boolean) : [],
      gallery: Array.isArray(gallery) ? gallery.filter(Boolean) : [],
      planningProcess: Array.isArray(planningProcess)
        ? planningProcess.filter(Boolean)
        : [],
    },
  };
};

module.exports = {
  CONSULTATION_TEAMS,
  REVIEW_STATUSES,
  ACTIVE_BOOKING_STATUSES,
  isValidObjectId,
  parseEventRequestPayload,
  parseMeetingPayload,
  parseEventPayload,
};
