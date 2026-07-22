const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const { env } = require("./config/env");
const { notFound } = require("./middleware/notFound");
const { errorHandler } = require("./middleware/errorHandler");

const { authRoutes } = require("./routes/authRoutes");
const { attendanceRoutes } = require("./routes/attendanceRoutes");
const { geofenceRoutes } = require("./routes/geofenceRoutes");
const { dashboardRoutes } = require("./routes/dashboardRoutes");
const { userRoutes } = require("./routes/userRoutes");
const { subjectRoutes } = require("./routes/subjectRoutes");
const { sessionRoutes } = require("./routes/sessionRoutes");
const { iotRoutes } = require("./routes/iotRoutes");
const { reportRoutes } = require("./routes/reportRoutes");

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(morgan("dev"));

  app.get("/api/health", (req, res) => res.json({ ok: true }));

  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/subjects", subjectRoutes);
  app.use("/api/attendance", attendanceRoutes);
  app.use("/api/geofence", geofenceRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/session", sessionRoutes);
  app.use("/api/iot", iotRoutes);
  app.use("/api/reports", reportRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
