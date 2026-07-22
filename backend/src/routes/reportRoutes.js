const express = require("express");
const { ReportController } = require("../controllers/reportController");
const { requireAuth, requireRole } = require("../middleware/auth");

const router = express.Router();

router.get(
  "/excel",
  requireAuth,
  requireRole("admin"),
  ReportController.exportExcel
);

router.get(
  "/pdf",
  requireAuth,
  requireRole("admin"),
  ReportController.exportPDF
);

module.exports = {
  reportRoutes: router,
};