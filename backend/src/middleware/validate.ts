import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ApiError } from '../utils/api-error';

export const validateBody = <T extends ZodTypeAny>(schema: T) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.body);

    if (!parsed.success) {
      return next(new ApiError(400, 'Validation failed', parsed.error.flatten()));
    }

    req.body = parsed.data;
    return next();
  };
};

export const validateParams = <T extends ZodTypeAny>(schema: T) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const parsed = schema.safeParse(req.params);

    if (!parsed.success) {
      return next(new ApiError(400, 'Validation failed', parsed.error.flatten()));
    }

    req.params = parsed.data;
    return next();
  };
};