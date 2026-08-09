import { z } from 'zod';
import { CustomerType, CustomerStatus } from '@prisma/client';

const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

export const createCustomerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    mobile: z.string().regex(/^[0-9]{10}$/, 'Mobile must be a valid 10-digit number'),
    email: z.string().email('Please enter a valid email address'),
    businessName: z.string().min(2, 'Business name must be at least 2 characters'),
    gstNumber: z
      .string()
      .nullable()
      .optional()
      .refine((val) => !val || gstRegex.test(val), {
        message: 'Invalid GST format (e.g. 22AAAAA1111A1Z1)',
      }),
    customerType: z.nativeEnum(CustomerType, {
      errorMap: () => ({ message: 'Invalid customer type' }),
    }),
    address: z.string().min(5, 'Address must be at least 5 characters'),
    status: z.nativeEnum(CustomerStatus, {
      errorMap: () => ({ message: 'Invalid customer status' }),
    }).default(CustomerStatus.LEAD),
    followUpDate: z
      .string()
      .nullable()
      .optional()
      .transform((val) => (val ? new Date(val) : null)),
    notes: z.string().nullable().optional(),
  }),
});

export const updateCustomerSchema = z.object({
  body: createCustomerSchema.shape.body.partial(),
});

export const createFollowupSchema = z.object({
  body: z.object({
    note: z.string().min(3, 'Follow-up note must be at least 3 characters'),
  }),
});
