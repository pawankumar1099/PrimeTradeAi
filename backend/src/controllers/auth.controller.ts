import type { Request, Response } from 'express';
import { clearAuthCookieOptions, authCookieOptions } from '../config/cookies';
import { authenticateUser, getAuthenticatedUser, registerUser } from '../services/auth.service';

const attachAuthCookie = (res: Response, token: string) => {
  res.cookie('auth_token', token, authCookieOptions);
};

export const register = async (req: Request, res: Response) => {
  const result = await registerUser(req.body);
  attachAuthCookie(res, result.token);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: result.user,
  });
};

export const login = async (req: Request, res: Response) => {
  const result = await authenticateUser(req.body);
  attachAuthCookie(res, result.token);

  res.json({
    success: true,
    message: 'Logged in successfully',
    data: result.user,
  });
};

export const me = async (req: Request, res: Response) => {
  const user = await getAuthenticatedUser(req.authUser?.id ?? '');

  res.json({
    success: true,
    data: user,
  });
};

export const logout = async (_req: Request, res: Response) => {
  res.clearCookie('auth_token', clearAuthCookieOptions);

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
};