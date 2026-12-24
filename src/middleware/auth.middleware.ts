// Import Express middleware types, JWT verification, and safe API errors.
import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { ApiError } from './error.middleware';

// Require a valid signed bearer token and attach its verified principal.
export const authenticate: RequestHandler = (request, _response, next): void => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    next(new ApiError(500, 'CONFIGURATION_ERROR', 'Server configuration error'));
    return;
  }

  const authorization = request.get('authorization');
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);
  if (!match) {
    next(new ApiError(401, 'AUTHENTICATION_REQUIRED', 'Authentication required'));
    return;
  }

  try {
    const verified = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
    if (typeof verified === 'string' || typeof verified.sub !== 'string' || !verified.sub) {
      next(new ApiError(401, 'INVALID_TOKEN', 'Invalid or expired token'));
      return;
    }

    request.user = {
      sub: verified.sub,
      ...(verified.iss ? { issuer: verified.iss } : {}),
      ...(verified.aud
        ? { audience: Array.isArray(verified.aud) ? verified.aud : [verified.aud] }
        : {}),
    };
    next();
  } catch {
    next(new ApiError(401, 'INVALID_TOKEN', 'Invalid or expired token'));
  }
};
