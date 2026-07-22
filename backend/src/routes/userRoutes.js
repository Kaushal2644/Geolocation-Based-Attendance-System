const express = require("express");
const { requireAuth, requireRole } = require("../middleware/auth");
const UserController = require("../controllers/UserController");

const userRoutes = express.Router();

userRoutes.get("/students", requireAuth, requireRole("admin"), UserController.listStudents);
userRoutes.put("/:id/deactivate", requireAuth, requireRole("admin"), UserController.deactivate);
userRoutes.put("/:id/activate", requireAuth, requireRole("admin"), UserController.activate);

module.exports = { userRoutes };
