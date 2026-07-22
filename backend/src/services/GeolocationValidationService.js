const { getActiveGeofence } = require("./GeofenceService");
const { isInsideGeofence, validateLatLng } = require("./LocationService");

async function validateLocationAgainstGeofence(location) {
  validateLatLng(location);
  const geofence = await getActiveGeofence();
  const { inside, distanceMeters } = isInsideGeofence({ location, geofence });

  return {
    status: inside ? "INSIDE" : "OUTSIDE",
    inside,
    distanceMeters: Math.round(distanceMeters),
    geofence: geofence
      ? {
          id: geofence._id.toString(),
          name: geofence.name,
          latitude: geofence.latitude,
          longitude: geofence.longitude,
          radius: geofence.radius,
        }
      : null,
  };
}

module.exports = { validateLocationAgainstGeofence };
