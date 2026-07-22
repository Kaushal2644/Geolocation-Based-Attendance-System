const { z } = require("zod");
const { asyncHandler } = require("../utils/asyncHandler");
const SessionService = require("../services/sessionService");

const startSchema = z.object({
  subjectId: z.string().min(1),
  period: z.number().min(1).max(12),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
});

const endSchema = z.object({
  sessionId: z.string().optional(),
});

const joinSchema = z.object({
  sessionId: z.string().optional(),
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
});

const locationUpdateSchema = z.object({
  location: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
});

const start = asyncHandler(async (req, res) => {
  const input = startSchema.parse(req.body);
  const session = await SessionService.startSession(input);
  res.status(201).json({ session });
});

const end = asyncHandler(async (req, res) => {
  const input = endSchema.parse(req.body || {});
  const session = await SessionService.endSession(input);
  res.json({ session });
});

const active = asyncHandler(async (req, res) => {
  const session = await SessionService.getActiveSession();
  res.json({ session });
});

const join = asyncHandler(async (req, res) => {
  const input = joinSchema.parse(req.body);
  const out = await SessionService.joinSession({
    userId: req.user._id,
    sessionId: input.sessionId,
    location: input.location,
  });
  res.status(out.accepted ? 201 : 200).json(out);
});

const locationUpdate = asyncHandler(async (req, res) => {
  const input = locationUpdateSchema.parse(req.body);
  const out = await SessionService.updateSessionLocation({
    userId: req.user._id,
    location: input.location,
  });
  res.json(out);
});

module.exports = { start, end, active, join, locationUpdate };
