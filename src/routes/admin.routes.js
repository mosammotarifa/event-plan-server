const express = require("express");
const { getCustomersOverview } = require("../controllers/admin.controller");

const router = express.Router();

router.get("/customers", getCustomersOverview);

module.exports = router;
