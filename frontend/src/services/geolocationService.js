import { getDistance } from "../utils/distance";

export function getCurrentPosition(options = { enableHighAccuracy: true, timeout: 10000 }) {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation is not supported in this browser"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        }),
      (err) => reject(err),
      options
    );
  });
}

export function watchPosition(onNext, onError, options = { enableHighAccuracy: true, maximumAge: 3000 }) {
  if (!navigator.geolocation) {
    onError?.(new Error("Geolocation is not supported in this browser"));
    return () => {};
  }
  const id = navigator.geolocation.watchPosition(
    (position) =>
      onNext({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
        accuracy: position.coords.accuracy,
      }),
    (err) => onError?.(err),
    options
  );
  return () => navigator.geolocation.clearWatch(id);
}

export function validateLocation({ location, geofence }) {
  if (!location || !geofence) return { inside: false, distanceMeters: null };
  const distanceMeters = getDistance(
    location.lat,
    location.lng,
    geofence.latitude,
    geofence.longitude
  );
  return {
    inside: distanceMeters <= geofence.radius,
    distanceMeters: Math.round(distanceMeters),
  };
}

