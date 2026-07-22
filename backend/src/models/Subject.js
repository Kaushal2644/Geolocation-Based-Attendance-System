const mongoose = require("mongoose");

const SubjectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    subjectCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    facultyName: { type: String, required: true, trim: true },
    className: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

SubjectSchema.index({ name: 1, className: 1 }, { unique: true });

module.exports = { Subject: mongoose.model("Subject", SubjectSchema) };
