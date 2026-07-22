const mongoose = require("mongoose");

const LectureSessionSchema = new mongoose.Schema(
  {
    subjectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },

    period: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },

    startTime: {
      type: Date,
      required: true,
      index: true,
    },

    endTime: {
      type: Date,
      required: true,
      index: true,
    },

    geofence: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
      radius: { type: Number, required: true },
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = { LectureSession: mongoose.model("LectureSession", LectureSessionSchema) };
