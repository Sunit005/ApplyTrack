/**
 * Wraps async Express route handlers so rejected promises are forwarded
 * to the centralized error-handling middleware instead of hanging requests.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
