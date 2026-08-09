import { z } from 'zod';
import { MovementType } from '@prisma/client';

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Product name must be at least 2 characters'),
    sku: z.string().min(3, 'SKU must be at least 3 characters').toUpperCase(),
    category: z.string().min(2, 'Category must be at least 2 characters'),
    unitPrice: z.number().positive('Unit price must be greater than zero'),
    minStockAlert: z.number().int().nonnegative('Minimum stock alert must be zero or positive').default(0),
    warehouseLocation: z.string().min(2, 'Warehouse location must be at least 2 characters'),
  }),
});

export const updateProductSchema = z.object({
  body: createProductSchema.shape.body.partial(),
});

export const adjustStockSchema = z.object({
  body: z.object({
    quantityChanged: z.number().int().positive('Quantity must be greater than zero'),
    movementType: z.nativeEnum(MovementType, {
      errorMap: () => ({ message: 'Movement type must be IN or OUT' }),
    }),
    reason: z.string().min(3, 'Reason must be at least 3 characters'),
  }),
});
