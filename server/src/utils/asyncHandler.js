/**
 * Async handler wrapper to eliminate try-catch blocks in controllers.
 * Catches rejected promises and forwards them to the error handler.
 * @param {Function} fn - Async route handler function
 * @returns {Function} Express middleware function
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = asyncHandler;
