const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { User } = require("../models/User");
const { HttpError } = require("../utils/httpError");

async function registerStudent({ name, email, password, deviceId }) {
  const exists = await User.findOne({ email });
  if (exists) throw new HttpError(409, "Email already registered");
  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashed,
    role: "student",
    deviceId: deviceId || null,
  });
  return { id: user._id.toString() };
}

async function login({ email, password }) {
  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new HttpError(401, "Invalid credentials");
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new HttpError(401, "Invalid credentials");
  if (user.isActive === false) throw new HttpError(403, "Account deactivated");

  const token = jwt.sign({ role: user.role }, env.jwtSecret, {
    subject: user._id.toString(),
    expiresIn: env.jwtExpiresIn,
  });

  return {
    token,
    user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role },
  };
}

module.exports = { registerStudent, login };
