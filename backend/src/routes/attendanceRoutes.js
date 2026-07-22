const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const AttendanceController = require("../controllers/AttendanceController");

const attendanceRoutes = express.Router();

attendanceRoutes.post("/mark", requireAuth, requireRole("student"), AttendanceController.mark);
attendanceRoutes.post(
  "/validate-location",
  requireAuth,
  requireRole("student", "admin"),
  AttendanceController.validateLocation
);
attendanceRoutes.get("/my", requireAuth, requireRole("student"), AttendanceController.myAttendanceHistory);
attendanceRoutes.get("/me", requireAuth, requireRole("student"), AttendanceController.myAttendance);
attendanceRoutes.get("/today", requireAuth, requireRole("student"), AttendanceController.todayStatus);

attendanceRoutes.get(
  "/all",
  requireAuth,
  requireRole("admin"),
  AttendanceController.allAttendance
);

module.exports = { attendanceRoutes };
