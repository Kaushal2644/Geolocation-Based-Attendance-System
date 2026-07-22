const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const GeofenceController = require("../controllers/GeofenceController");

const geofenceRoutes = express.Router();

geofenceRoutes.get("/", requireAuth, GeofenceController.get);
geofenceRoutes.post("/", requireAuth, requireRole("admin"), GeofenceController.upsert);

module.exports = { geofenceRoutes };
