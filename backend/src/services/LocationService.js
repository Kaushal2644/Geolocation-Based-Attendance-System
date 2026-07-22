const { HttpError } = require("../utils/httpError");

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

function haversineMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function validateLatLng(location) {
  if (!location) throw new HttpError(400, "Missing location");
  const { lat, lng } = location;
  if (typeof lat !== "number" || typeof lng !== "number") {
    throw new HttpError(400, "Invalid location");
  }
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    throw new HttpError(400, "Invalid location");
  }
}

function isInsideGeofence({ location, geofence }) {
  validateLatLng(location);
  if (!geofence) throw new HttpError(400, "Geofence not configured");
  const dist = haversineMeters(location.lat, location.lng, geofence.lat, geofence.lng);
  return { inside: dist <= geofence.radius, distanceMeters: dist };
}

module.exports = { isInsideGeofence, haversineMeters, validateLatLng };
