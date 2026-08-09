import { z } from 'zod';

export const createChallanSchema = z.object({
  body: z.object({
    customerId: z.number().int().positive('Customer ID must be a valid positive integer'),
    items: z
      .array(
        z.object({
          productId: z.number().int().positive('Product ID must be a valid positive integer'),
          quantity: z.number().int().positive('Quantity must be at least 1'),
        })
      )
      .min(1, 'Challan must contain at least one line item'),
  }),
});

export const updateChallanSchema = z.object({
  body: z.object({
    customerId: z.number().int().positive('Customer ID must be a valid positive integer').optional(),
    items: z
      .array(
        z.object({
          productId: z.number().int().positive('Product ID must be a valid positive integer'),
          quantity: z.number().int().positive('Quantity must be at least 1'),
        })
      )
      .min(1, 'Challan must contain at least one line item')
      .optional(),
  }),
});
