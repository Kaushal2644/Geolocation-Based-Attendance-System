const jwt = require("jsonwebtoken");
const { env } = require("../config/env");
const { HttpError } = require("../utils/httpError");
const { User } = require("../models/User");

async function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  const [, token] = auth.split(" ");
  if (!token) return next(new HttpError(401, "Missing Authorization token"));

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.sub).select("-password");
    if (!user) return next(new HttpError(401, "Invalid token"));
    if (user.isActive === false) return next(new HttpError(403, "Account deactivated"));
    req.user = user;
    next();
  } catch (e) {
    next(new HttpError(401, "Invalid token"));
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, "Unauthorized"));
    if (!roles.includes(req.user.role)) return next(new HttpError(403, "Forbidden"));
    next();
  };
}

module.exports = { requireAuth, requireRole };
