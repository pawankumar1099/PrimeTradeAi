import { z } from 'zod';

export const taskIdSchema = z.object({
  id: z.string().min(1),
});

export const taskCreateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1000).optional().or(z.literal('')),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'DONE']).optional(),
});

export const taskUpdateSchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  status: z.enum(['PENDING', 'IN_PROGRESS', 'DONE']).optional(),
});