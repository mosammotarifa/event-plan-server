const { ObjectId } = require("mongodb");
const { getCollection } = require("../config/db");
const { isValidObjectId } = require("../utils/validation");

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

module.exports = {
  listCollection,
  getServiceById,
  getEventById,
};
