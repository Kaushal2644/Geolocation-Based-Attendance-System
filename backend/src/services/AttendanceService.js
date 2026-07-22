const { Attendance } = require("../models/Attendance");
const { User } = require("../models/User");
const { HttpError } = require("../utils/httpError");
const { toUtcDateString } = require("../utils/date");
const { getActiveGeofence } = require("./GeofenceService");
const { isInsideGeofence, validateLatLng } = require("./LocationService");

async function markAttendance({
  userId,
  subjectId,
  period,
  source = "web",
  location,
  deviceId,
  geofence,
  now = new Date(),
}) {
  const date = toUtcDateString(now);

  if (!subjectId) {
    throw new HttpError(400, "Missing subjectId");
  }

  if (!period || Number(period) < 1) {
    throw new HttpError(400, "Invalid period");
  }

  const existing = await Attendance.findOne({
    userId,
    subjectId,
    date,
    period: Number(period),
  });

  if (existing) {
    throw new HttpError(409, "Attendance already marked");
  }

  validateLatLng(location);

  // ---------------- IOT ----------------
  if (source === "iot") {
    if (!deviceId) {
      throw new HttpError(400, "Missing deviceId");
    }

    const user = await User.findById(userId);

    if (!user) {
      throw new HttpError(404, "User not found");
    }

    if (!user.deviceId || user.deviceId !== deviceId) {
      throw new HttpError(403, "Device not linked");
    }

    if (!geofence) {
      throw new HttpError(400, "Missing lecture geofence");
    }

    const { inside, distanceMeters } = isInsideGeofence({
      location,
      geofence,
    });
    console.log({ location, geofence, distanceMeters });
    if (!inside) {
      throw new HttpError(
        400,
        `Outside allowed area (${Math.round(distanceMeters)}m away)`
      );
    }

    return await Attendance.create({
      userId,
      subjectId,
      date,
      period: Number(period),
      status: "present",
      location: {
        lat: location.lat,
        lng: location.lng,
      },
      source: "iot",
      deviceId,
    });
  }

  // ---------------- WEB ----------------
  const activeGeofence = await getActiveGeofence();

  const { inside, distanceMeters } = isInsideGeofence({
    location,
    geofence: activeGeofence,
  });

  if (!inside) {
    throw new HttpError(
      400,
      `Outside allowed area (${Math.round(distanceMeters)}m away)`
    );
  }

  return await Attendance.create({
    userId,
    subjectId,
    date,
    period: Number(period),
    status: "present",
    location: {
      lat: location.lat,
      lng: location.lng,
    },
    source: "web",
    deviceId: null,
  });
}

async function getMyAttendance({ userId, subjectId, limit = 200 }) {
  const filter = { userId };
  if (subjectId) filter.subjectId = subjectId;

  const items = await Attendance.find(filter)
    .sort({ date: -1 })
    .limit(limit)
    .populate("subjectId", "name facultyName className")
    .lean();
  return items;
}

async function getMyAttendanceHistory({ userId, limit = 500 }) {
  const items = await Attendance.find({ userId })
    .sort({ date: -1, period: -1, createdAt: -1 })
    .limit(limit)
    .populate("subjectId", "name")
    .lean();

  return items.map((item) => ({
    date: item.date,
    subjectName: item.subjectId?.name || "Unknown",
    period: item.period,
    status: item.status,
  }));
}

async function getAllAttendance({ page = 1, pageSize = 50, subjectId, period }) {
  const skip = (page - 1) * pageSize;
  const filter = {};
  if (subjectId) filter.subjectId = subjectId;
  if (period) filter.period = Number(period);

  const [items, total] = await Promise.all([
    Attendance.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(pageSize)
      .populate("userId", "name email role deviceId")
      .populate("subjectId", "name facultyName className")
      .lean(),
    Attendance.countDocuments(filter),
  ]);
  return { items, total, page, pageSize };
}

async function getTodayStatus({ userId, now = new Date(), subjectId }) {
  const date = toUtcDateString(now);
  const filter = { userId, date };
  if (subjectId) filter.subjectId = subjectId;
  const recs = await Attendance.find(filter).populate("subjectId", "name").lean();
  return {
    date,
    status: recs.length > 0 ? "present" : "absent",
    marked: recs.length > 0,
    records: recs,
  };
}

module.exports = {
  markAttendance,
  getMyAttendance,
  getMyAttendanceHistory,
  getAllAttendance,
  getTodayStatus,
};
