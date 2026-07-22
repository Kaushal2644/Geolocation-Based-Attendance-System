const { HttpError } = require("../utils/httpError");

function errorHandler(err, req, res, next) {
  const isHttp = err instanceof HttpError;
  const status = isHttp ? err.status : 500;

  const payload = {
    message: err.message || "Server error",
  };
  if (isHttp && err.details) payload.details = err.details;
  if (process.env.NODE_ENV !== "production" && !isHttp) {
    payload.stack = err.stack;
  }

  res.status(status).json(payload);
}

module.exports = { errorHandler };
