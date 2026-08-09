import { Router } from 'express';
import { ProductsController } from './products.controller';
import { authenticate } from '../../middleware/authenticate';
import { authorize } from '../../middleware/authorize';
import { validate } from '../../middleware/validate';
import { createProductSchema, updateProductSchema, adjustStockSchema } from './products.validation';

const router = Router();

// Create product catalog (Admin and Warehouse only)
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'WAREHOUSE'),
  validate(createProductSchema),
  ProductsController.create
);

// List products (All authenticated staff)
router.get(
  '/',
  authenticate,
  authorize('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'),
  ProductsController.findAll
);

// Product detail (All authenticated staff)
router.get(
  '/:id',
  authenticate,
  authorize('ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS'),
  ProductsController.findById
);

// Edit product (Admin and Warehouse only)
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'WAREHOUSE'),
  validate(updateProductSchema),
  ProductsController.update
);

// Get product stock movements (Admin, Warehouse, and Accounts)
router.get(
  '/:id/stock-movements',
  authenticate,
  authorize('ADMIN', 'WAREHOUSE', 'ACCOUNTS'),
  ProductsController.getStockMovements
);

// Adjust/Log manual stock movement (Admin and Warehouse only)
router.post(
  '/:id/adjust-stock',
  authenticate,
  authorize('ADMIN', 'WAREHOUSE'),
  validate(adjustStockSchema),
  ProductsController.adjustStock
);

export default router;
