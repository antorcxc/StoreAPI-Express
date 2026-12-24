// Import Express types and Zod schema types for request validation.
import type { RequestHandler } from 'express';
import { z, type ZodType } from 'zod';
import { ApiError } from './error.middleware';

// Define the independently validated parts of a request.
export interface RequestSchemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

// Validate configured request sections and retain their parsed output.
export const validateRequest = (schemas: RequestSchemas): RequestHandler => {
  return (request, _response, next): void => {
    const validated: ValidatedRequestData = {};
    const issues: Array<{
      section: keyof RequestSchemas;
      path: string[];
      message: string;
      code: string;
    }> = [];

    for (const section of ['body', 'params', 'query'] as const) {
      const schema = schemas[section];
      if (!schema) {
        continue;
      }

      const result = schema.safeParse(request[section]);
      if (!result.success) {
        issues.push(...result.error.issues.map((issue) => ({
          section,
          path: issue.path.map(String),
          message: issue.message,
          code: issue.code,
        })));
        continue;
      }

      validated[section] = result.data;
    }

    if (issues.length > 0) {
      next(new ApiError(400, 'VALIDATION_ERROR', 'Request validation failed', issues));
      return;
    }

    request.validated = validated;
    next();
  };
};

// Keep validated values grouped so handlers can consume schema-parsed data.
export interface ValidatedRequestData {
  body?: z.output<ZodType>;
  params?: z.output<ZodType>;
  query?: z.output<ZodType>;
}

// Describe a request narrowed to its validated body, params, and query types.
export type ValidatedRequest<
  TBody = unknown,
  TParams = unknown,
  TQuery = unknown,
> = Express.Request & {
  validated: {
    body?: TBody;
    params?: TParams;
    query?: TQuery;
  };
};
