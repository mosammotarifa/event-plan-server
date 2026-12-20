const { ObjectId } = require("mongodb");
const { getCollection } = require("../config/db");
const {
  ACTIVE_BOOKING_STATUSES,
  REVIEW_STATUSES,
  isValidObjectId,
  parseMeetingPayload,
} = require("../utils/validation");

const COLLECTION_NAME = "meetings";

/**
 * Fetches consultation bookings sorted newest first, with optional filters.
 */
const getMeetings = async (req, res) => {
  try {
    const { email, status, consultationTeam } = req.query || {};
    const filter = {};

    if (email) {
      filter.email = { $regex: `^${String(email).trim()}$`, $options: "i" };
    }
    if (status) {
      filter.status = String(status).trim().toLowerCase();
    }
    if (consultationTeam) {
      filter.consultationTeam = String(consultationTeam).trim();
    }

    const meetings = await getCollection(COLLECTION_NAME)
      .find(filter)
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
 * Returns already-booked time slots for a specific date and consultation team.
 */
const getBookedSlots = async (req, res) => {
  try {
    const { date, consultationTeam } = req.query || {};
    if (!date) {
      return res.status(400).send({
        success: false,
        message: "Date query parameter is required.",
      });
    }

    const query = {
      date: String(date).trim(),
      status: { $in: ACTIVE_BOOKING_STATUSES },
    };

    if (consultationTeam) {
      query.consultationTeam = String(consultationTeam).trim();
    }

    const existing = await getCollection(COLLECTION_NAME)
      .find(query, { projection: { time: 1, consultationTeam: 1, status: 1 } })
      .toArray();

    const bookedTimes = Array.from(new Set(existing.map((item) => item.time)));

    res.status(200).send({
      date: query.date,
      consultationTeam: consultationTeam || null,
      bookedTimes,
      slots: existing,
    });
  } catch (error) {
    console.error("Failed to fetch booked time slots:", error);
    res.status(500).send({
      success: false,
      message: "Failed to check booked time slots",
    });
  }
};

/**
 * Books a new consultation meeting if the team/date/time slot is available.
 */
const createMeeting = async (req, res) => {
  try {
    const { error, data } = parseMeetingPayload(req.body);
    if (error) {
      return res.status(400).send({
        success: false,
        message: error,
      });
    }

    const meetingsCollection = getCollection(COLLECTION_NAME);

    // Enforce single active appointment per consultation team, date, and time
    const conflictingBooking = await meetingsCollection.findOne({
      consultationTeam: data.consultationTeam,
      date: data.date,
      time: data.time,
      status: { $in: ACTIVE_BOOKING_STATUSES },
    });

    if (conflictingBooking) {
      return res.status(409).send({
        success: false,
        code: "SLOT_UNAVAILABLE",
        message: `The ${data.time} slot on ${data.date} for ${data.consultationTeam} is already booked. Please choose another time.`,
      });
    }

    const newMeeting = {
      ...data,
      status: "pending",
      adminNote: "",
      createdAt: new Date(),
    };

    const result = await meetingsCollection.insertOne(newMeeting);

    res.status(201).send({
      success: true,
      message: "Consultation request submitted and awaiting admin confirmation.",
      insertedId: result.insertedId,
      meeting: {
        _id: result.insertedId,
        ...newMeeting,
      },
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
 * Allows an admin to accept or reject a consultation booking.
 */
const updateMeetingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body || {};

    if (!isValidObjectId(id)) {
      return res.status(400).send({
        success: false,
        message: "Invalid meeting ID",
      });
    }

    const normalizedStatus = String(status || "").toLowerCase();
    if (!["accepted", "rejected", "pending"].includes(normalizedStatus) || !REVIEW_STATUSES.includes(normalizedStatus)) {
      return res.status(400).send({
        success: false,
        message: "Status must be pending, accepted, or rejected.",
      });
    }

    const meetingsCollection = getCollection(COLLECTION_NAME);
    const existing = await meetingsCollection.findOne({ _id: new ObjectId(id) });

    if (!existing) {
      return res.status(404).send({
        success: false,
        message: "Consultation booking not found",
      });
    }

    if (normalizedStatus === "accepted" && existing.consultationTeam) {
      const conflict = await meetingsCollection.findOne({
        _id: { $ne: existing._id },
        consultationTeam: existing.consultationTeam,
        date: existing.date,
        time: existing.time,
        status: "accepted",
      });

      if (conflict) {
        return res.status(409).send({
          success: false,
          message:
            "Another consultation is already accepted for this team, date, and time.",
        });
      }
    }

    await meetingsCollection.updateOne(
      { _id: existing._id },
      {
        $set: {
          status: normalizedStatus,
          adminNote: typeof adminNote === "string" ? adminNote.trim() : existing.adminNote || "",
          reviewedAt: new Date(),
          updatedAt: new Date(),
        },
      },
    );

    res.status(200).send({
      success: true,
      message: `Consultation booking ${normalizedStatus}.`,
    });
  } catch (error) {
    console.error("Failed to update consultation status:", error);
    res.status(500).send({
      success: false,
      message: "Failed to update consultation status",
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
  getBookedSlots,
  createMeeting,
  updateMeetingStatus,
  deleteMeeting,
};
