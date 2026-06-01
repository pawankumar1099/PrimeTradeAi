import type { User } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { comparePassword, hashPassword } from '../lib/password';
import { signAuthToken } from '../lib/jwt';
import { ApiError } from '../utils/api-error';
import { normalizeEmail } from '../utils/sanitize';

type AuthInput = {
  email: string;
  password: string;
};

type RegisterInput = {
  name: string;
  email: string;
  password: string;
};

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
  updatedAt: true,
} as const;

const mapUser = (user: Pick<User, 'id' | 'name' | 'email' | 'role' | 'createdAt' | 'updatedAt'>) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const createToken = (user: { id: string; email: string; name: string; role: 'USER' | 'ADMIN' }) => {
  return signAuthToken({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
};

export const registerUser = async (input: RegisterInput) => {
  const email = normalizeEmail(input.email);
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    throw new ApiError(409, 'Email is already registered');
  }

  const passwordHash = await hashPassword(input.password);

  const user = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email,
      passwordHash,
    },
    select: userSelect,
  });

  return {
    user: mapUser(user),
    token: createToken(user),
  };
};

export const authenticateUser = async (input: AuthInput) => {
  const email = normalizeEmail(input.email);
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      passwordHash: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await comparePassword(input.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const safeUser = mapUser(user);

  return {
    user: safeUser,
    token: createToken(safeUser),
  };
};

export const getAuthenticatedUser = async (userId: string) => {
  if (!userId) {
    throw new ApiError(401, 'Authentication required');
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: userSelect,
  });

  if (!user) {
    throw new ApiError(401, 'Authentication required');
  }

  return mapUser(user);
};