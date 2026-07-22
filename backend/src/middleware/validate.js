const { ZodError } = require("zod");
const { HttpError } = require("../utils/httpError");

function validate({ body, query, params } = {}) {
  return (req, res, next) => {
    try {
      if (body) req.body = body.parse(req.body);
      if (query) req.query = query.parse(req.query);
      if (params) req.params = params.parse(req.params);
      next();
    } catch (e) {
      if (e instanceof ZodError) {
        return next(new HttpError(400, "Validation error", e.issues));
      }
      next(e);
    }
  };
}

module.exports = { validate };
