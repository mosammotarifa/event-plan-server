const { ObjectId } = require("mongodb");
const { getCollection } = require("../config/db");
const {
  REVIEW_STATUSES,
  isValidObjectId,
  parseEventRequestPayload,
} = require("../utils/validation");

const COLLECTION_NAME = "eventRequests";

/**
 * Fetches all event requests.
 */
const getEventRequests = async (req, res) => {
  try {
    const result = await getCollection(COLLECTION_NAME).find().toArray();
    res.send(result);
  } catch (error) {
    console.error("Failed to fetch event requests:", error);
    res.status(500).send({ message: "Failed to fetch event requests" });
  }
};

/**
 * Creates a new event planning request.
 */
const createEventRequest = async (req, res) => {
  try {
    const { error, data } = parseEventRequestPayload(req.body);
    if (error) {
      return res.status(400).send({ success: false, message: error });
    }

    const newEventRequest = {
      ...data,
      status: "pending",
      createdAt: new Date(),
    };

    const result = await getCollection(COLLECTION_NAME).insertOne(newEventRequest);

    res.status(201).send({
      success: true,
      message: "Your event request has been submitted successfully!",
      insertedId: result.insertedId,
    });
  } catch (error) {
    console.error("Event request error:", error);
    res.status(500).send({
      success: false,
      message: "Failed to submit your event request.",
    });
  }
};

/**
 * Updates an existing event request by ID.
 */
const updateEventRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid request ID",
      });
    }

    const { error, data } = parseEventRequestPayload(req.body);
    if (error) {
      return res.status(400).send({ success: false, message: error });
    }

    const result = await getCollection(COLLECTION_NAME).updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          ...data,
          updatedAt: new Date(),
        },
      }
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({
        success: false,
        message: "Event request not found",
      });
    }

    res.send({
      success: true,
      message: "Event request updated successfully!",
    });
  } catch (error) {
    console.error("Failed to update event request:", error);
    res.status(500).send({
      success: false,
      message: "Failed to update event request",
    });
  }
};

/**
 * Deletes an event request by ID.
 */
const deleteEventRequest = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid request ID",
      });
    }

    const result = await getCollection(COLLECTION_NAME).deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({
        success: false,
        message: "Event request not found",
      });
    }

    res.send({
      success: true,
      message: "Event request deleted successfully!",
    });
  } catch (error) {
    console.error("Failed to delete event request:", error);
    res.status(500).send({
      success: false,
      message: "Failed to delete event request",
    });
  }
};

/**
 * Allows an admin to update an event request status (pending/accepted/rejected).
 */
const updateEventRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body || {};

    if (!isValidObjectId(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid request ID",
      });
    }

    const normalizedStatus = String(status || "").toLowerCase();
    if (!REVIEW_STATUSES.includes(normalizedStatus)) {
      return res.status(400).send({
        success: false,
        message: "Status must be pending, accepted, or rejected.",
      });
    }

    const result = await getCollection(COLLECTION_NAME).updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: normalizedStatus,
          adminNote: typeof adminNote === "string" ? adminNote.trim() : "",
          reviewedAt: new Date(),
          updatedAt: new Date(),
        },
      },
    );

    if (result.matchedCount === 0) {
      return res.status(404).send({
        success: false,
        message: "Event request not found",
      });
    }

    res.send({
      success: true,
      message: `Event request ${normalizedStatus}.`,
    });
  } catch (error) {
    console.error("Failed to update event request status:", error);
    res.status(500).send({
      success: false,
      message: "Failed to update event request status",
    });
  }
};

module.exports = {
  getEventRequests,
  createEventRequest,
  updateEventRequest,
  updateEventRequestStatus,
  deleteEventRequest,
};
