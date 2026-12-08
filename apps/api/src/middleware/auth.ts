import type { NextFunction, Request, Response } from 'express';
import { isTokenExpiredError, verifyAccessToken, type AccessTokenPayload } from '../lib/jwt.js';
import { forbidden, unauthorized } from '../lib/errors.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(unauthorized());
  try {
    req.user = verifyAccessToken(header.slice(7));
    next();
  } catch (err) {
    // `TOKEN_EXPIRED` lets the client drop the stale session and ask for a
    // fresh sign-in instead of retrying the same request forever.
    next(
      isTokenExpiredError(err)
        ? unauthorized('Session expired, please sign in again', 'TOKEN_EXPIRED')
        : unauthorized('Invalid token', 'TOKEN_INVALID'),
    );
  }
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') return next(forbidden('Admin access required'));
  next();
}
