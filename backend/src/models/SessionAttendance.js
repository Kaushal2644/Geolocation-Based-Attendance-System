const mongoose = require("mongoose");

const SessionAttendanceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: "LectureSession", required: true, index: true },
    joinedAt: { type: Date, default: null },
    leftAt: { type: Date, default: null },
    status: { type: String, enum: ["present", "absent"], default: "absent", index: true },
    violations: [{ type: String, enum: ["late", "early_exit"] }],
  },
  { timestamps: true }
);

SessionAttendanceSchema.index({ userId: 1, sessionId: 1 }, { unique: true });

module.exports = { SessionAttendance: mongoose.model("SessionAttendance", SessionAttendanceSchema) };
