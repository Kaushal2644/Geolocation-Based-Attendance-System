const { User } = require("../models/User");
const { LectureSession } = require("../models/LectureSession");
const { Attendance } = require("../models/Attendance");
const { Geofence } = require("../models/Geofence");
const express = require("express");
const { markAttendance } = require("../services/AttendanceService");
const router = express.Router();

router.post("/location", async (req, res) => {
  console.log("REQ BODY:", req.body);
  try {
    const { deviceId, latitude, longitude } = req.body;

    const deviceLat = Number(latitude);
    const deviceLng = Number(longitude);

    if (Number.isNaN(deviceLat) || Number.isNaN(deviceLng)) {
      return res.status(400).json({
        success: false,
        message: "Invalid GPS coordinates",
      });
    }

    const user = await User.findOne({ deviceId });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Unknown Device",
      });
    }

    const activeSession = await LectureSession.findOne({
      isActive: true,
    });

    if (!activeSession) {
      console.log("No active lecture session.");
      return res.json({
        success: true,
        message: "Location updated. No active lecture session.",
      });
    }

    try {
      await markAttendance({
        userId: user._id,
        subjectId: activeSession.subjectId,
        period: activeSession.period, // Replace this if your LectureSession stores period
        source: "iot",
        deviceId,
        location: {
          lat: deviceLat,
          lng: deviceLng,
        },
        geofence: activeSession.geofence,
      });

      console.log("✅ Attendance marked successfully");
    } catch (err) {
      if (err.status === 409) {
        console.log("ℹ️ Attendance already marked");
      } else if (err.status === 400) {
        console.log(err.message);
      } else {
        throw err;
      }
    }

    user.lastLocation = {
      lat: deviceLat,
      lng: deviceLng,
      satellites: req.body.satellites,
      hdop: req.body.hdop,
      updatedAt: new Date(),
    };

    await user.save();

    console.log("Location Updated:", user.name);

    res.json({
      success: true,
      message: "Location Updated",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

router.get("/latest-location/:deviceId", async (req, res) => {
  try {
    const user = await User.findOne({
      deviceId: req.params.deviceId,
    });

    if (!user || !user.lastLocation) {
      return res.status(404).json({
        success: false,
        message: "Location not found",
      });
    }

    res.json(user.lastLocation);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
});

module.exports = {
  iotRoutes: router,
};
