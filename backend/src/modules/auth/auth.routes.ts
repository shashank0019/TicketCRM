import { Router } from 'express';
import { AuthController } from './auth.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { loginSchema, registerSchema } from './auth.validation';

const router = Router();

// Public login route
router.post('/login', validate(loginSchema), AuthController.login);

// Admin-only registration route for new staff members
router.post(
  '/register',
  authenticate,
  authorize('ADMIN'),
  validate(registerSchema),
  AuthController.register
);

export default router;
