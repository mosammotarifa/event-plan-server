const { ObjectId } = require("mongodb");
const { getCollection } = require("../config/db");

const isAdminEmail = (email) => {
  if (!email) return false;
  const raw = process.env.ADMIN_EMAILS || "";
  const list = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(String(email).trim().toLowerCase());
};

/**
 * Verifies that the incoming request originates from an admin via either:
 * 1) Matching x-admin-secret header (when ADMIN_API_SECRET is configured), or
 * 2) A valid Better Auth session Bearer token belonging to an admin user.
 */
const requireAdmin = async (req, res, next) => {
  try {
    const adminSecret = process.env.ADMIN_API_SECRET;
    const providedSecret = req.headers["x-admin-secret"];

    if (adminSecret && providedSecret && providedSecret === adminSecret) {
      return next();
    }

    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return res.status(401).send({
        success: false,
        message: "Authentication required. Only admins can manage events.",
      });
    }

    const session = await getCollection("session").findOne({
      token,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return res.status(401).send({
        success: false,
        message: "Invalid or expired session.",
      });
    }

    const userCollection = getCollection("user");
    const userFilters = [{ _id: session.userId }, { id: session.userId }];
    if (
      typeof session.userId === "string" &&
      ObjectId.isValid(session.userId)
    ) {
      userFilters.push({ _id: new ObjectId(session.userId) });
    }

    const user = await userCollection.findOne({ $or: userFilters });

    if (
      !user ||
      (String(user.role || "").toLowerCase() !== "admin" &&
        !isAdminEmail(user.email))
    ) {
      return res.status(403).send({
        success: false,
        message: "Forbidden: Only admins can create or delete events.",
      });
    }

    req.adminUser = user;
    return next();
  } catch (error) {
    console.error("Admin authorization error:", error);
    return res.status(500).send({
      success: false,
      message: "Failed to verify admin permissions.",
    });
  }
};

module.exports = {
  requireAdmin,
};
