const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const SessionController = require("../controllers/SessionController");

const sessionRoutes = express.Router();

sessionRoutes.post("/start", requireAuth, requireRole("admin"), SessionController.start);
sessionRoutes.post("/end", requireAuth, requireRole("admin"), SessionController.end);
sessionRoutes.get("/active", requireAuth, requireRole("student", "admin"), SessionController.active);

sessionRoutes.post("/join", requireAuth, requireRole("student"), SessionController.join);
sessionRoutes.post(
  "/location-update",
  requireAuth,
  requireRole("student"),
  SessionController.locationUpdate
);

module.exports = { sessionRoutes };
