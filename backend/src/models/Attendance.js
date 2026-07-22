const mongoose = require("mongoose");

const AttendanceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true, index: true },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD in UTC
    period: { type: Number, required: true, min: 1, max: 12, index: true },
    status: { type: String, enum: ["present", "absent"], required: true },
    location: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    source: { type: String, enum: ["web", "iot"], required: true, default: "web" },
    deviceId: { type: String, default: null },
  },
  { timestamps: true }
);

AttendanceSchema.index({ userId: 1, date: 1, subjectId: 1, period: 1 }, { unique: true });

module.exports = { Attendance: mongoose.model("Attendance", AttendanceSchema) };
