import { Router } from 'express';
import { getActivities } from '../controllers/activity.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Protect this route - require user authentication
router.get('/', authenticate, getActivities);

export default router;
