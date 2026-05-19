import { Router } from 'express';
import { body } from 'express-validator';
import {
  getAllUsers,
  updateUserRole,
  deleteUser,
} from '../controllers/user.controller';
import { authenticate, authorizeAdmin } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';

const router = Router();

// Protect all routes to authenticated admins only
router.use(authenticate);
router.use(authorizeAdmin);

const updateRoleValidation = [
  body('role')
    .isIn(['admin', 'sales'])
    .withMessage('Role must be either admin or sales'),
];

router.get('/', getAllUsers);
router.put('/:id/role', validate(updateRoleValidation), updateUserRole);
router.delete('/:id', deleteUser);

export default router;
