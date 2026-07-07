const ApiError = require("../utils/ApiError");

// Catches any request that didn't match a route above it.
const notFound = (req, res, next) => {
  next(new ApiError(404, `Route not found - ${req.originalUrl}`));
};

module.exports = notFound;
