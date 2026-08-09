import { Router } from 'express';
import { ChallansController } from './challans.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createChallanSchema, updateChallanSchema } from './challans.validation';

const router = Router();

// Create a draft challan (Admin and Sales only)
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'SALES'),
  validate(createChallanSchema),
  ChallansController.create
);

// Edit a draft challan (Admin and Sales only)
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'SALES'),
  validate(updateChallanSchema),
  ChallansController.update
);

// Confirm a challan (Admin, Sales, and Warehouse)
router.post(
  '/:id/confirm',
  authenticate,
  authorize('ADMIN', 'SALES', 'WAREHOUSE'),
  ChallansController.confirm
);

// Cancel a challan (Admin, Sales, and Warehouse)
router.post(
  '/:id/cancel',
  authenticate,
  authorize('ADMIN', 'SALES', 'WAREHOUSE'),
  ChallansController.cancel
);

// List challans (All authenticated staff)
router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'),
  ChallansController.findAll
);

// Challan details (All authenticated staff)
router.get(
  '/:id',
  authenticate,
  authorize('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'),
  ChallansController.findById
);

export default router;
