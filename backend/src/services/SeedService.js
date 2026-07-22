const bcrypt = require("bcryptjs");
const { env } = require("../config/env");
const { User } = require("../models/User");

async function seedInitialAdmin() {
  const { email, password, name } = env.seedAdmin;
  if (!email || !password) return;

  const existing = await User.findOne({ email });
  if (existing) return;

  const hashed = await bcrypt.hash(password, 10);
  await User.create({
    name,
    email,
    password: hashed,
    role: "admin",
  });
}

module.exports = { seedInitialAdmin };
