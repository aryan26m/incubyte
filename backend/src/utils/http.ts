import type { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Wraps sync or async Express route handlers and forwards any thrown or
 * rejected errors to the centralized error middleware.
 */
export function handleRoute(
  fn: (req: Request, res: Response, next: NextFunction) => unknown | Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Normalizes an Express route param to a single string (Express v5 types allow string[]).
 */
export function getRouteParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? '';
  }
  return value ?? '';
}
