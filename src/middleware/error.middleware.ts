// Import Express error-handler types and validation error types.
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

// Represent errors whose messages and details are safe to return to clients.
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Forward unmatched routes to the common JSON error handler.
export const notFoundHandler: RequestHandler = (request, _response, next): void => {
  next(new ApiError(404, 'NOT_FOUND', `Route ${request.method} ${request.path} not found`));
};

// Serialize known client errors safely and hide unexpected internal details.
export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next): void => {
  if (error instanceof ApiError) {
    response.status(error.status).json({
      error: {
        code: error.code,
        message: error.message,
        ...(error.details === undefined ? {} : { details: error.details }),
      },
    });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: error.issues.map((issue) => ({
          path: issue.path.map(String),
          message: issue.message,
          code: issue.code,
        })),
      },
    });
    return;
  }

  console.error('Unhandled request error:', error);
  response.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Internal server error',
    },
  });
};
