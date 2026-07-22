const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["admin", "student"], required: true, default: "student" },
    isActive: { type: Boolean, default: true },
    deviceId: { type: String, default: null, index: true },
    lastLocation: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      satellites: { type: Number, default: null },
      hdop: { type: Number, default: null },
      updatedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

module.exports = { User: mongoose.model("User", UserSchema) };
