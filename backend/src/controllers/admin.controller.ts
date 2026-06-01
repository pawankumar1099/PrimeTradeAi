import type { Request, Response } from 'express';
import { prisma } from '../lib/prisma';

export const listUsers = async (_req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  res.json({
    success: true,
    data: users,
  });
};

export const stats = async (_req: Request, res: Response) => {
  const [users, tasks, adminUsers] = await Promise.all([
    prisma.user.count(),
    prisma.task.count(),
    prisma.user.count({ where: { role: 'ADMIN' } }),
  ]);

  res.json({
    success: true,
    data: {
      users,
      tasks,
      adminUsers,
    },
  });
};