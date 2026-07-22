const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const DashboardController = require("../controllers/DashboardController");

const dashboardRoutes = express.Router();

dashboardRoutes.get("/student", requireAuth, requireRole("student"), DashboardController.studentStats);
dashboardRoutes.get("/admin", requireAuth, requireRole("admin"), DashboardController.adminStats);

module.exports = { dashboardRoutes };
