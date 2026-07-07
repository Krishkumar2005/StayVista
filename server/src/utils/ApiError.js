// Small custom error class so controllers can just `throw new ApiError(404, "...")`
// and the central error handler takes care of the response shape.
class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = ApiError;
