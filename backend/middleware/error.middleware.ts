import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/errors';
import { logger } from '../utils/logger';

/**
 * Global error handling middleware
 */
export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error
  logger.error({
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url,
    ip: req.ip,
    user: req.user?.userId
  });

  // Default error values
  let statusCode = 500;
  let message = 'Internal server error';
  let error = 'SERVER_ERROR';
  let validationErrors = undefined;

  // Handle AppError
  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    error = err.error || 'APP_ERROR';
    validationErrors = err.validationErrors;
  } 
  // Handle validation errors
  else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    error = 'VALIDATION_ERROR';
  }
  // Handle MongoDB errors
  else if (err.name === 'MongoError' || err.name === 'MongoServerError') {
    if ((err as any).code === 11000) {
      statusCode = 409;
      message = 'Duplicate entry';
      error = 'DUPLICATE_ERROR';
    }
  }
  // Handle JWT errors
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
    error = 'AUTH_ERROR';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
    error = 'TOKEN_EXPIRED';
  }
  // Handle Postgres errors
  else if ((err as any).code) {
    const pgError = err as any;
    switch (pgError.code) {
      case '23505': // Unique violation
        statusCode = 409;
        message = 'Duplicate entry';
        error = 'DUPLICATE_ERROR';
        break;
      case '23503': // Foreign key violation
        statusCode = 400;
        message = 'Referenced entity not found';
        error = 'REFERENCE_ERROR';
        break;
      case '23502': // Not null violation
        statusCode = 400;
        message = 'Required field missing';
        error = 'MISSING_FIELD';
        break;
      case '22P02': // Invalid text representation
        statusCode = 400;
        message = 'Invalid data format';
        error = 'INVALID_FORMAT';
        break;
    }
  }

  // Send error response
  const response: any = {
    success: false,
    error,
    message,
    statusCode
  };

  // Add validation errors if present
  if (validationErrors) {
    response.validationErrors = validationErrors;
  }

  // Add stack trace in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

/**
 * Handle 404 errors
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const error = new AppError(`Resource not found: ${req.originalUrl}`, 404, 'NOT_FOUND');
  next(error);
};

/**
 * Async error wrapper
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

export default errorHandler;
