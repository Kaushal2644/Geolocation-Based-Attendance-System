const { Geofence } = require("../models/Geofence");

async function getActiveGeofence() {
  // For simplicity: single active geofence (latest).
  const gf = await Geofence.findOne().sort({ updatedAt: -1 });
  return gf;
}

async function upsertGeofence({ name, latitude, longitude, radius }) {
  const existing = await Geofence.findOne().sort({ updatedAt: -1 });
  if (!existing) {
    return Geofence.create({ name, latitude, longitude, radius });
  }
  existing.name = name;
  existing.latitude = latitude;
  existing.longitude = longitude;
  existing.radius = radius;
  await existing.save();
  return existing;
}

module.exports = { getActiveGeofence, upsertGeofence };
