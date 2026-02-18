export abstract class AppError extends Error {
  abstract readonly statusCode: number;
  abstract readonly isOperational: boolean;

  constructor(message: string, public readonly context?: Record<string, unknown>) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  readonly statusCode = 400;
  readonly isOperational = true;
}

export class NotFoundError extends AppError {
  readonly statusCode = 404;
  readonly isOperational = true;
}

export class ConflictError extends AppError {
  readonly statusCode = 409;
  readonly isOperational = true;
}

export class UnprocessableEntityError extends AppError {
  readonly statusCode = 422;
  readonly isOperational = true;
}

export class InternalServerError extends AppError {
  readonly statusCode = 500;
  readonly isOperational = false;
}

export class ExternalApiError extends AppError {
  readonly statusCode = 502;
  readonly isOperational = true;

  constructor(
    message: string,
    public readonly originalError?: unknown,
    context?: Record<string, unknown>
  ) {
    super(message, context);
  }
}

export class CircuitBreakerOpenError extends AppError {
  readonly statusCode = 503;
  readonly isOperational = true;
}
