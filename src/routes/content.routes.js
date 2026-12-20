const express = require("express");
const {
  listCollection,
  getServiceById,
  getEventById,
  createEvent,
  deleteEvent,
} = require("../controllers/content.controller");
const { requireAdmin } = require("../middleware/auth.middleware");

const router = express.Router();

const STATIC_COLLECTION_ROUTES = [
  { path: "/achievements", collection: "achievements", label: "achievements" },
  { path: "/events", collection: "events", label: "events" },
  { path: "/services", collection: "services", label: "services" },
  { path: "/reasons", collection: "reasons", label: "reasons" },
  { path: "/howwework", collection: "howwework", label: "how we work steps" },
  { path: "/faq", collection: "FAQ", label: "FAQs" },
];

STATIC_COLLECTION_ROUTES.forEach(({ path, collection, label }) => {
  router.get(path, listCollection(collection, label));
});

router.get("/events/:id", getEventById);
router.post("/events", requireAdmin, createEvent);
router.delete("/events/:id", requireAdmin, deleteEvent);
router.get("/services/:serviceId", getServiceById);

module.exports = router;
