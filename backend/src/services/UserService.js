const { User } = require("../models/User");
const { HttpError } = require("../utils/httpError");

async function listStudents() {
  const items = await User.find({ role: "student" }).select("-password").sort({ createdAt: -1 }).lean();
  return items;
}

async function setStudentActive(userId, isActive) {
  const user = await User.findById(userId).select("-password");
  if (!user) throw new HttpError(404, "User not found");
  if (user.role !== "student") throw new HttpError(400, "Only students can be deactivated or activated");

  user.isActive = isActive;
  await user.save();
  return user.toObject();
}

async function deactivateStudent(userId) {
  return setStudentActive(userId, false);
}

async function activateStudent(userId) {
  return setStudentActive(userId, true);
}

module.exports = { listStudents, deactivateStudent, activateStudent };
