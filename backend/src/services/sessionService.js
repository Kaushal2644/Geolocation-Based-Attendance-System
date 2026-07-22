const { LectureSession } = require("../models/LectureSession");
const { SessionAttendance } = require("../models/SessionAttendance");
const { Subject } = require("../models/Subject");
const { HttpError } = require("../utils/httpError");
const { getActiveGeofence } = require("./GeofenceService");
const {
  evaluateSessionAttendance,
  checkSessionGeofence,
} = require("./attendanceValidationService");

const JOIN_WINDOW_MS = 3 * 60 * 1000;

async function getActiveSession() {
  return LectureSession.findOne({ isActive: true }).sort({ startTime: -1 }).populate("subjectId", "name");
}

async function startSession({ subjectId,period, startTime, endTime }) {
  const [active, geofence, subject] = await Promise.all([
    getActiveSession(),
    getActiveGeofence(),
    Subject.findById(subjectId),
  ]);
  if (active) throw new HttpError(409, "An active lecture session already exists");
  if (!subject) throw new HttpError(404, "Subject not found");
  if (!geofence) throw new HttpError(400, "Geofence not configured");

  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new HttpError(400, "Invalid startTime or endTime");
  }
  if (end <= start) throw new HttpError(400, "endTime must be after startTime");

  return LectureSession.create({
    subjectId,
    period,
    startTime: start,
    endTime: end,
    geofence: { lat: geofence.latitude, lng: geofence.longitude, radius: geofence.radius },
    isActive: true,
  });
}

async function endSession({ sessionId, now = new Date() }) {
  const session = sessionId
    ? await LectureSession.findById(sessionId)
    : await LectureSession.findOne({ isActive: true }).sort({ startTime: -1 });
  if (!session) throw new HttpError(404, "No active session found");

  session.isActive = false;
  if (session.endTime > now) {
    session.endTime = now;
  }
  await session.save();

  const rows = await SessionAttendance.find({ sessionId: session._id });
  await Promise.all(
    rows.map(async (row) => {
      row.status = evaluateSessionAttendance({
        joinedAt: row.joinedAt,
        violations: row.violations || [],
      });
      await row.save();
    })
  );

  return session;
}

async function joinSession({ userId, sessionId, location, now = new Date() }) {
  const session = sessionId
    ? await LectureSession.findById(sessionId)
    : await LectureSession.findOne({ isActive: true }).sort({ startTime: -1 });
  if (!session || !session.isActive) throw new HttpError(404, "No active session found");

  const existing = await SessionAttendance.findOne({ userId, sessionId: session._id });
  if (existing) throw new HttpError(409, "Already joined this session");

  const joinDeadline = new Date(new Date(session.startTime).getTime() + JOIN_WINDOW_MS);
  if (now > joinDeadline) {
    const lateEntry = await SessionAttendance.create({
      userId,
      sessionId: session._id,
      joinedAt: now,
      status: "absent",
      violations: ["late"],
    });
    return { session, attendance: lateEntry, accepted: false };
  }

  const { inside } = checkSessionGeofence({ location, session });
  if (!inside) throw new HttpError(400, "You must be inside geofence to join");

  const attendance = await SessionAttendance.create({
    userId,
    sessionId: session._id,
    joinedAt: now,
    status: "absent",
    violations: [],
  });
  return { session, attendance, accepted: true };
}

async function updateSessionLocation({ userId, location, now = new Date() }) {
  const session = await LectureSession.findOne({ isActive: true }).sort({ startTime: -1 });
  if (!session) throw new HttpError(404, "No active session found");

  const attendance = await SessionAttendance.findOne({ userId, sessionId: session._id });
  if (!attendance) throw new HttpError(409, "Join session before location update");

  const { inside } = checkSessionGeofence({ location, session });
  if (!inside && !attendance.violations.includes("early_exit")) {
    attendance.violations.push("early_exit");
    attendance.leftAt = now;
  }

  attendance.status = evaluateSessionAttendance({
    joinedAt: attendance.joinedAt,
    violations: attendance.violations,
  });
  await attendance.save();

  return { session, attendance, inside };
}

module.exports = {
  JOIN_WINDOW_MS,
  getActiveSession,
  startSession,
  endSession,
  joinSession,
  updateSessionLocation,
};
