const { z } = require("zod");
const { asyncHandler } = require("../utils/asyncHandler");
const UserService = require("../services/UserService");

const idParamSchema = z.object({
  id: z.string().min(1),
});

const listStudents = asyncHandler(async (req, res) => {
  const items = await UserService.listStudents();
  res.json({ items });
});

const deactivate = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const user = await UserService.deactivateStudent(id);
  res.json({ user });
});

const activate = asyncHandler(async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const user = await UserService.activateStudent(id);
  res.json({ user });
});

module.exports = { listStudents, deactivate, activate };
