const { ObjectId } = require("mongodb");
const { getCollection } = require("../config/db");
const {
  isValidObjectId,
  parseEventPayload,
} = require("../utils/validation");

/**
 * Creates a GET handler that returns all documents from a MongoDB collection.
 * @param {string} collectionName
 * @param {string} label
 */
const listCollection = (collectionName, label) => async (req, res) => {
  try {
    const result = await getCollection(collectionName).find().toArray();
    res.send(result);
  } catch (error) {
    console.error(`Failed to fetch ${label}:`, error);
    res.status(500).send({ message: `Failed to fetch ${label}` });
  }
};

/**
 * Builds a MongoDB filter matching either a custom string key or ObjectId.
 * @param {string} id
 * @param {string} customField
 * @returns {Record<string, unknown>}
 */
const buildIdOrCustomFilter = (id, customField) => {
  const conditions = [{ [customField]: id }];
  if (isValidObjectId(id)) {
    conditions.unshift({ _id: new ObjectId(id) });
  }
  return conditions.length === 1 ? conditions[0] : { $or: conditions };
};

/**
 * Fetches a single service document by MongoDB ObjectId or serviceId.
 */
const getServiceById = async (req, res) => {
  try {
    const { serviceId } = req.params;
    const result = await getCollection("services").findOne(
      buildIdOrCustomFilter(serviceId, "serviceId"),
    );

    if (!result) {
      return res.status(404).send({ message: "Service not found" });
    }

    res.send(result);
  } catch (error) {
    console.error("Failed to fetch service details:", error);
    res.status(500).send({ message: "Failed to fetch service details" });
  }
};

/**
 * Fetches a single event document by MongoDB ObjectId or eventId.
 */
const getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await getCollection("events").findOne(
      buildIdOrCustomFilter(id, "eventId"),
    );

    if (!result) {
      return res.status(404).send({ message: "Event not found" });
    }

    res.send(result);
  } catch (error) {
    console.error("Failed to fetch event details:", error);
    res.status(500).send({ message: "Failed to fetch event details" });
  }
};

/**
 * Creates a new portfolio event (admin only).
 */
const createEvent = async (req, res) => {
  try {
    const { error, data } = parseEventPayload(req.body);
    if (error) {
      return res.status(400).send({
        success: false,
        message: error,
      });
    }

    const newEvent = {
      ...data,
      createdBy: req.adminUser?.email || "admin",
      createdAt: new Date(),
    };

    const result = await getCollection("events").insertOne(newEvent);

    res.status(201).send({
      success: true,
      message: "Event created successfully.",
      insertedId: result.insertedId,
      event: {
        _id: result.insertedId,
        ...newEvent,
      },
    });
  } catch (error) {
    console.error("Failed to create event:", error);
    res.status(500).send({
      success: false,
      message: "Failed to create event",
    });
  }
};

/**
 * Deletes a portfolio event by ObjectId or eventId (admin only).
 */
const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await getCollection("events").deleteOne(
      buildIdOrCustomFilter(id, "eventId"),
    );

    if (result.deletedCount === 0) {
      return res.status(404).send({
        success: false,
        message: "Event not found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Event deleted successfully",
    });
  } catch (error) {
    console.error("Failed to delete event:", error);
    res.status(500).send({
      success: false,
      message: "Failed to delete event",
    });
  }
};

module.exports = {
  listCollection,
  getServiceById,
  getEventById,
  createEvent,
  deleteEvent,
};
