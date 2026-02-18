import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../shared/errors/AppError';
import { logger } from '../../shared/utils/logger';
import { config } from '../../shared/config/env';

export function errorHandler(
  error: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): Response {
  logger.error({
    message: error.message,
    stack: error.stack,
    url: req.url,
    method: req.method,
    body: req.body,
  });

  if (error instanceof AppError) {
    return res.status(error.statusCode).json({
      success: false,
      error: {
        name: error.name,
        message: error.message,
        ...(error.context && { context: error.context }),
        ...(config.NODE_ENV !== 'production' && { stack: error.stack }),
      },
      timestamp: new Date().toISOString(),
    });
  }

  // Unhandled errors
  const statusCode = 500;
  return res.status(statusCode).json({
    success: false,
    error: {
      name: 'InternalServerError',
      message: config.NODE_ENV === 'production' ? 'Internal server error' : error.message,
      ...(config.NODE_ENV !== 'production' && { stack: error.stack }),
    },
    timestamp: new Date().toISOString(),
  });
}

export function notFoundHandler(req: Request, res: Response): Response {
  return res.status(404).json({
    success: false,
    error: {
      name: 'NotFoundError',
      message: `Route ${req.method} ${req.url} not found`,
    },
    timestamp: new Date().toISOString(),
  });
}
