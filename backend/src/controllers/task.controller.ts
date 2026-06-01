import type { Request, Response } from 'express';
import {
  createTaskForUser,
  deleteTaskById,
  getTaskById,
  listTasksForUser,
  updateTaskById,
} from '../services/task.service';

export const listTasks = async (req: Request, res: Response) => {
  const tasks = await listTasksForUser(req.authUser!);

  res.json({
    success: true,
    data: tasks,
  });
};

export const createTask = async (req: Request, res: Response) => {
  const task = await createTaskForUser(req.authUser!, req.body);

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    data: task,
  });
};

export const readTask = async (req: Request, res: Response) => {
  const taskId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const task = await getTaskById(taskId, req.authUser!);

  res.json({
    success: true,
    data: task,
  });
};

export const updateTask = async (req: Request, res: Response) => {
  const taskId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const task = await updateTaskById(taskId, req.authUser!, req.body);

  res.json({
    success: true,
    message: 'Task updated successfully',
    data: task,
  });
};

export const deleteTask = async (req: Request, res: Response) => {
  const taskId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  await deleteTaskById(taskId, req.authUser!);

  res.json({
    success: true,
    message: 'Task deleted successfully',
  });
};