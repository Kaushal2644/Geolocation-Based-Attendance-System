const { isInsideGeofence } = require("./LocationService");

function evaluateSessionAttendance({ joinedAt, violations }) {
  if (!joinedAt) return "absent";
  return violations.length === 0 ? "present" : "absent";
}

function checkSessionGeofence({ location, session }) {
  return isInsideGeofence({
    location,
    geofence: {
      latitude: session.geofence.lat,
      longitude: session.geofence.lng,
      radius: session.geofence.radius,
    },
  });
}

module.exports = { evaluateSessionAttendance, checkSessionGeofence };
