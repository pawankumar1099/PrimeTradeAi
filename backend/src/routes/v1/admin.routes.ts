import { Router } from 'express';
import { listUsers, stats } from '../../controllers/admin.controller';
import { authenticate, requireRole } from '../../middleware/auth';
import { asyncHandler } from '../../utils/async-handler';

export const adminRouter = Router();

adminRouter.use(authenticate, requireRole('ADMIN'));

adminRouter.get('/users', asyncHandler(listUsers));
adminRouter.get('/stats', asyncHandler(stats));