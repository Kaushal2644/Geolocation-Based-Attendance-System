const { z } = require("zod");
const { asyncHandler } = require("../utils/asyncHandler");
const GeofenceService = require("../services/GeofenceService");

const upsertSchema = z.object({
  name: z.string().min(2),
  latitude: z.number(),
  longitude: z.number(),
  radius: z.number().positive(), // meters
});

const get = asyncHandler(async (req, res) => {
  const gf = await GeofenceService.getActiveGeofence();
  res.json({ geofence: gf });
});

const upsert = asyncHandler(async (req, res) => {
  const input = upsertSchema.parse(req.body);
  const gf = await GeofenceService.upsertGeofence(input);
  res.status(201).json({ geofence: gf });
});

module.exports = { get, upsert };
