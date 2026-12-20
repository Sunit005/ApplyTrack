import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // Malformed JSON request body
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload';
    errors = null;
  }

  // Invalid MongoDB ObjectId (CastError)
  if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid identifier for field "${err.path}"`;
    errors = null;
  }

  // Mongoose Schema Validation Error
  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  }

  // MongoDB Duplicate Key Error
  if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with the provided unique value already exists';
    errors = null;
  }

  // Database connectivity / server selection errors
  if (
    err.name === 'MongooseServerSelectionError' ||
    err.name === 'MongoNetworkError' ||
    err.name === 'MongoNotConnectedError' ||
    err.name === 'MongoServerSelectionError'
  ) {
    statusCode = 503;
    message = 'Database service is temporarily unavailable';
    errors = null;
  }

  // CORS origin rejection
  if (err.message === 'Origin not allowed by CORS policy') {
    statusCode = 403;
    message = 'Origin not allowed by CORS policy';
    errors = null;
  }

  // Avoid leaking internal details for unexpected 500 errors in production
  if (statusCode >= 500 && env.isProduction && !err.isOperational) {
    message = statusCode === 503
      ? 'Database service is temporarily unavailable'
      : 'Internal server error';
  }

  if (!env.isTest && statusCode >= 500) {
    console.error(`[Error ${statusCode}]`, err.message);
  }

  const responseBody = {
    success: false,
    message,
  };

  if (errors && errors.length > 0) {
    responseBody.errors = errors;
  }

  if (!env.isProduction && !env.isTest && statusCode >= 500 && err.stack) {
    responseBody.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
};
