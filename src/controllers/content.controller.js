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
 * Fetches a single service document by its MongoDB ObjectId.
 */
const getServiceById = async (req, res) => {
  try {
    const { serviceId } = req.params;

    if (!isValidObjectId(serviceId)) {
      return res.status(400).send({ message: "Invalid service ID" });
    }

    const result = await getCollection("services").findOne({
      _id: new ObjectId(serviceId),
    });

    if (!result) {
      return res.status(404).send({ message: "Service not found" });
    }

    res.send(result);
  } catch (error) {
    console.error("Failed to fetch service details:", error);
    res.status(500).send({ message: "Failed to fetch service details" });
  }
};

module.exports = {
  listCollection,
  getServiceById,
};
