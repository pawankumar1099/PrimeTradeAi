import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/api-error';

export const notFoundHandler = (_req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError(404, 'Route not found'));
};

export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.flatten(),
    });
  }

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
      errors: error.details,
    });
  }

  if (error && typeof error === 'object' && 'code' in error) {
    const code = (error as { code?: string }).code;

    if (code === 'P2002') {
      return res.status(409).json({
        success: false,
        message: 'A record with the same unique value already exists',
      });
    }

    if (code === 'P2025') {
      return res.status(404).json({
        success: false,
        message: 'Record not found',
      });
    }
  }

  console.error(error);
  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};