const { ObjectId } = require("mongodb");
const { getCollection } = require("../config/db");
const { isValidObjectId } = require("../utils/validation");

const COLLECTION_NAME = "meetings";

/**
 * Fetches all consultation meeting requests sorted newest first.
 */
const getMeetings = async (req, res) => {
  try {
    const meetings = await getCollection(COLLECTION_NAME)
      .find()
      .sort({ createdAt: -1 })
      .toArray();

    res.status(200).send(meetings);
  } catch (error) {
    console.error("Failed to fetch consultation requests:", error);
    res.status(500).send({
      message: "Failed to fetch consultation requests",
    });
  }
};

/**
 * Books a new consultation meeting.
 */
const createMeeting = async (req, res) => {
  try {
    const bookingData = req.body || {};

    const newMeeting = {
      ...bookingData,
      status: "pending",
      createdAt: new Date(),
    };

    const result = await getCollection(COLLECTION_NAME).insertOne(newMeeting);

    res.status(201).send({
      success: true,
      message: "Consultation booked successfully",
      insertedId: result.insertedId,
    });
  } catch (error) {
    console.error("Failed to book consultation:", error);
    res.status(500).send({
      success: false,
      message: "Failed to book consultation",
    });
  }
};

/**
 * Deletes a consultation booking by ID.
 */
const deleteMeeting = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidObjectId(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid meeting ID",
      });
    }

    const result = await getCollection(COLLECTION_NAME).deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).send({
        success: false,
        message: "Consultation booking not found",
      });
    }

    res.status(200).send({
      success: true,
      message: "Consultation booking deleted successfully",
    });
  } catch (error) {
    console.error("Failed to delete consultation booking:", error);
    res.status(500).send({
      success: false,
      message: "Failed to delete consultation booking",
    });
  }
};

module.exports = {
  getMeetings,
  createMeeting,
  deleteMeeting,
};
