import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  // Log the full error in development mode
  if (process.env.NODE_ENV !== 'test') {
    console.error('🔥 Error Handler captured:', err);
  }

  // Handle Zod Schema validation errors
  if (err instanceof ZodError) {
    const firstIssue = err.issues[0];
    return res.status(400).json({
      error: {
        message: firstIssue.message,
        field: firstIssue.path.map(String).join('.') || null,
      },
    });
  }

  // Handle Prisma unique constraint violations (e.g. unique SKU, email, challan number)
  if (err.code === 'P2002') {
    const fields = (err.meta?.target as string[]) || [];
    return res.status(409).json({
      error: {
        message: `A record with this ${fields.join(', ')} already exists.`,
        field: fields[0] || null,
      },
    });
  }

  // Handle standard HTTP status errors
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return res.status(status).json({
    error: {
      message,
      field: err.field || null,
    },
  });
};
