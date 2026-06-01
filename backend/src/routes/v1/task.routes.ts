import { Router } from 'express';
import { createTask, deleteTask, listTasks, readTask, updateTask } from '../../controllers/task.controller';
import { authenticate } from '../../middleware/auth';
import { validateBody, validateParams } from '../../middleware/validate';
import { taskCreateSchema, taskIdSchema, taskUpdateSchema } from '../../schemas/task.schemas';
import { asyncHandler } from '../../utils/async-handler';

export const taskRouter = Router();

taskRouter.use(authenticate);

taskRouter.get('/', asyncHandler(listTasks));
taskRouter.post('/', validateBody(taskCreateSchema), asyncHandler(createTask));
taskRouter.get('/:id', validateParams(taskIdSchema), asyncHandler(readTask));
taskRouter.put('/:id', validateParams(taskIdSchema), validateBody(taskUpdateSchema), asyncHandler(updateTask));
taskRouter.delete('/:id', validateParams(taskIdSchema), asyncHandler(deleteTask));