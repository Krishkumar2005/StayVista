// Wraps async route handlers so we don't have to write try/catch in every
// single controller. Any rejected promise gets forwarded to next() -> errorHandler.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
