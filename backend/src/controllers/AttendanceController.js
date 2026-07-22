const { z } = require("zod");
const { asyncHandler } = require("../utils/asyncHandler");
const AttendanceService = require("../services/AttendanceService");
const GeolocationValidationService = require("../services/GeolocationValidationService");

const markSchema = z.object({
  subjectId: z.string().min(1),
  period: z.number().int().min(1).max(12),
  source: z.enum(["web", "iot"]).optional(),
  location: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .optional(),
  deviceId: z.string().min(2).optional(),
});

const myQuerySchema = z.object({
  subjectId: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
});

const adminQuerySchema = z.object({
  subjectId: z.string().optional(),
  period: z.coerce.number().int().min(1).max(12).optional(),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(200).optional(),
});

const validateLocationSchema = z.object({
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
});

const mark = asyncHandler(async (req, res) => {
  const input = markSchema.parse(req.body);
  const doc = await AttendanceService.markAttendance({
    userId: req.user._id,
    subjectId: input.subjectId,
    period: input.period,
    source: "iot",
    location: input.location,
    deviceId: input.deviceId,
  });
  res.status(201).json({ attendance: doc });
});

const myAttendance = asyncHandler(async (req, res) => {
  const q = myQuerySchema.parse(req.query);
  const items = await AttendanceService.getMyAttendance({
    userId: req.user._id,
    subjectId: q.subjectId,
    limit: q.limit,
  });
  res.json({ items });
});

const myAttendanceHistory = asyncHandler(async (req, res) => {
  const q = myQuerySchema.parse(req.query);
  const items = await AttendanceService.getMyAttendanceHistory({
    userId: req.user._id,
    limit: q.limit,
  });
  res.json({ items });
});

const todayStatus = asyncHandler(async (req, res) => {
  const q = myQuerySchema.parse(req.query);
  const out = await AttendanceService.getTodayStatus({ userId: req.user._id, subjectId: q.subjectId });
  res.json(out);
});

const allAttendance = asyncHandler(async (req, res) => {
  const q = adminQuerySchema.parse(req.query);
  const out = await AttendanceService.getAllAttendance({
    page: q.page || 1,
    pageSize: q.pageSize || 50,
    subjectId: q.subjectId,
    period: q.period,
  });
  res.json(out);
});

const validateLocation = asyncHandler(async (req, res) => {
  const input = validateLocationSchema.parse(req.body);
  const out = await GeolocationValidationService.validateLocationAgainstGeofence(input.location);
  res.json(out);
});

module.exports = {
  mark,
  myAttendance,
  myAttendanceHistory,
  allAttendance,
  todayStatus,
  validateLocation,
};
