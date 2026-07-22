const { z } = require("zod");
const { asyncHandler } = require("../utils/asyncHandler");
const DashboardService = require("../services/DashboardService");

const studentStatsQuery = z.object({
  year: z.coerce.number().int().min(2000).max(2100).optional(),
});

const adminStatsQuery = z.object({
  days: z.coerce.number().int().min(7).max(365).optional(),
});

const studentStats = asyncHandler(async (req, res) => {
  const q = studentStatsQuery.parse(req.query);
  const out = await DashboardService.studentStats({ userId: req.user._id, year: q.year });
  res.json(out);
});

const adminStats = asyncHandler(async (req, res) => {
  const q = adminStatsQuery.parse(req.query);
  const out = await DashboardService.adminOverallStats({ days: q.days || 30 });
  res.json(out);
});

module.exports = { studentStats, adminStats };
