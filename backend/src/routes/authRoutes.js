const express = require("express");
const { requireAuth } = require("../middleware/auth");
const AuthController = require("../controllers/AuthController");

const authRoutes = express.Router();

// Student register only (admin is seeded / manual)
authRoutes.post("/register", AuthController.register);
authRoutes.post("/login", AuthController.login);
authRoutes.get("/me", requireAuth, AuthController.me);

module.exports = { authRoutes };
