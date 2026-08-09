import { Router } from 'express';
import { CustomersController } from './customers.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createCustomerSchema, updateCustomerSchema, createFollowupSchema } from './customers.validation';

const router = Router();

// Create customer (Admin and Sales only)
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'SALES'),
  validate(createCustomerSchema),
  CustomersController.create
);

// List customers (All authenticated staff)
router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'),
  CustomersController.findAll
);

// Customer detail (All authenticated staff)
router.get(
  '/:id',
  authenticate,
  authorize('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'),
  CustomersController.findById
);

// Edit customer (Admin and Sales only)
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'SALES'),
  validate(updateCustomerSchema),
  CustomersController.update
);

// Add follow-up note (Admin and Sales only)
router.post(
  '/:id/followups',
  authenticate,
  authorize('ADMIN', 'SALES'),
  validate(createFollowupSchema),
  CustomersController.addFollowup
);

export default router;
