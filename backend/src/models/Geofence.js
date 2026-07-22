const mongoose = require("mongoose");

const GeofenceSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    radius: { type: Number, required: true }, // meters
  },
  { timestamps: true }
);

module.exports = { Geofence: mongoose.model("Geofence", GeofenceSchema) };
