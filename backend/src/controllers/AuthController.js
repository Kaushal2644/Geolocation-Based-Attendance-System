const { z } = require("zod");
const { asyncHandler } = require("../utils/asyncHandler");
const AuthService = require("../services/AuthService");

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  deviceId: z.string().min(2).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const out = await AuthService.registerStudent(input);
  res.status(201).json(out);
});

const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body);
  const out = await AuthService.login(input);
  res.json(out);
});

const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

module.exports = { register, login, me };
