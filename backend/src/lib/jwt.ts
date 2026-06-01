import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export type AuthTokenPayload = {
  sub: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
};

export const signAuthToken = (payload: AuthTokenPayload) =>
  jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });

export const verifyAuthToken = (token: string) => jwt.verify(token, env.JWT_SECRET) as AuthTokenPayload;