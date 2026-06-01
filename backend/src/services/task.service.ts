import type { Role, TaskStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { ApiError } from '../utils/api-error';

type AuthUser = {
  id: string;
  role: Role;
};

type TaskInput = {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
};

const taskSelect = {
  id: true,
  title: true,
  description: true,
  status: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
  owner: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
} as const;

const canAccessTask = (taskOwnerId: string, user: AuthUser) => user.role === 'ADMIN' || taskOwnerId === user.id;

export const listTasksForUser = async (user: AuthUser) => {
  const whereClause = user.role === 'ADMIN' ? undefined : { ownerId: user.id };

  return prisma.task.findMany({
    ...(whereClause ? { where: whereClause } : {}),
    orderBy: { updatedAt: 'desc' },
    select: taskSelect,
  });
};

export const createTaskForUser = async (user: AuthUser, input: Required<Pick<TaskInput, 'title'>> & TaskInput) => {
  return prisma.task.create({
    data: {
      title: input.title!.trim(),
      description: input.description?.trim() || null,
      status: input.status ?? 'PENDING',
      ownerId: user.id,
    },
    select: taskSelect,
  });
};

export const getTaskById = async (taskId: string, user: AuthUser) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: taskSelect,
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (!canAccessTask(task.ownerId, user)) {
    throw new ApiError(403, 'You do not have permission to access this task');
  }

  return task;
};

export const updateTaskById = async (taskId: string, user: AuthUser, input: TaskInput) => {
  const task = await getTaskById(taskId, user);

  return prisma.task.update({
    where: { id: task.id },
    data: {
      title: input.title?.trim() ?? task.title,
      description:
        input.description === undefined
          ? task.description
          : input.description === null
            ? null
            : input.description.trim() || null,
      status: input.status ?? task.status,
    },
    select: taskSelect,
  });
};

export const deleteTaskById = async (taskId: string, user: AuthUser) => {
  const task = await getTaskById(taskId, user);

  await prisma.task.delete({
    where: { id: task.id },
  });
};