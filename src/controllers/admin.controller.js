const { getCollection } = require("../config/db");

/**
 * Aggregates all registered users and booking customers for the admin view:
 * - bookedCustomers: customers who booked consultations and/or event requests
 * - registeredOnlyUsers: signed-up users who have never booked yet
 */
const getCustomersOverview = async (req, res) => {
  try {
    const [users, meetings, eventRequests] = await Promise.all([
      getCollection("user")
        .find({}, { projection: { password: 0 } })
        .sort({ createdAt: -1 })
        .toArray(),
      getCollection("meetings").find().sort({ createdAt: -1 }).toArray(),
      getCollection("eventRequests").find().sort({ createdAt: -1 }).toArray(),
    ]);

    const customerMap = new Map();

    const getOrCreateEntry = (email, defaults = {}) => {
      const key = String(email || "").trim().toLowerCase();
      if (!key) return null;

      if (!customerMap.has(key)) {
        customerMap.set(key, {
          email: defaults.email || key,
          name: defaults.name || "Guest Customer",
          phone: defaults.phone || "",
          role: defaults.role || "customer",
          isRegistered: Boolean(defaults.isRegistered),
          emailVerified: Boolean(defaults.emailVerified),
          accountCreatedAt: defaults.accountCreatedAt || null,
          meetings: [],
          eventRequests: [],
        });
      }

      const entry = customerMap.get(key);
      if (defaults.isRegistered) {
        entry.isRegistered = true;
        entry.role = defaults.role || entry.role;
        entry.emailVerified = Boolean(defaults.emailVerified);
        entry.accountCreatedAt = defaults.accountCreatedAt || entry.accountCreatedAt;
        if (defaults.name) entry.name = defaults.name;
      }
      if (!entry.phone && defaults.phone) {
        entry.phone = defaults.phone;
      }
      return entry;
    };

    users.forEach((user) => {
      getOrCreateEntry(user.email, {
        email: user.email,
        name: user.name || "Registered User",
        role: user.role || "customer",
        isRegistered: true,
        emailVerified: Boolean(user.emailVerified),
        accountCreatedAt: user.createdAt || null,
      });
    });

    meetings.forEach((meeting) => {
      const entry = getOrCreateEntry(meeting.email, {
        email: meeting.email,
        name: meeting.fullName || "Consultation Client",
        phone: meeting.phone || "",
      });
      if (entry) {
        entry.meetings.push(meeting);
      }
    });

    eventRequests.forEach((request) => {
      const entry = getOrCreateEntry(request.email, {
        email: request.email,
        name: request.fullName || "Event Client",
        phone: request.phone || "",
      });
      if (entry) {
        entry.eventRequests.push(request);
      }
    });

    const allCustomers = Array.from(customerMap.values()).map((entry) => ({
      ...entry,
      totalBookings: entry.meetings.length + entry.eventRequests.length,
    }));

    const bookedCustomers = allCustomers.filter(
      (customer) => customer.totalBookings > 0,
    );
    const registeredOnlyUsers = allCustomers.filter(
      (customer) => customer.isRegistered && customer.totalBookings === 0,
    );

    const summary = {
      totalRegisteredUsers: users.length,
      bookedCustomersCount: bookedCustomers.length,
      registeredOnlyCount: registeredOnlyUsers.length,
      totalMeetings: meetings.length,
      pendingMeetings: meetings.filter((m) => (m.status || "pending") === "pending").length,
      acceptedMeetings: meetings.filter((m) => m.status === "accepted").length,
      rejectedMeetings: meetings.filter((m) => m.status === "rejected").length,
      totalEventRequests: eventRequests.length,
    };

    res.status(200).send({
      summary,
      bookedCustomers,
      registeredOnlyUsers,
    });
  } catch (error) {
    console.error("Failed to load admin customer overview:", error);
    res.status(500).send({
      success: false,
      message: "Failed to load customers overview",
    });
  }
};

module.exports = {
  getCustomersOverview,
};
