const AppError = require('../utils/AppError');

const notFound = (req, _res, next) => next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message;
  let details = err.details;

  if (err.type === 'entity.parse.failed') {
    status = 400; message = 'Request body is not valid JSON.';
  } else if (err.type === 'entity.too.large') {
    status = 413; message = 'Request body is too large.';
  } else if (err.name === 'ValidationError') {
    status = 400; message = 'Validation failed.';
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === 'CastError') {
    status = 400; message = `Invalid value for "${err.path}".`;
  } else if (err.code === 11000) {
    status = 409; message = 'That value is already in use.';
  } else if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    status = 401; message = 'Your session is invalid or has expired. Please sign in again.';
  }

  if (status >= 500) {
    console.error(err);
    message = 'Something went wrong on our side. Please try again.';
  }
  res.status(status).json({ error: { message, ...(details && { details }) } });
}

module.exports = { notFound, errorHandler };
