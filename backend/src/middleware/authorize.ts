import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';

export const authorize = (...roles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user) {
      return res.status(401).json({
        error: {
          message: 'Authentication is required before authorization.',
          field: null,
        },
      });
    }

    if (!roles.includes(user.role)) {
      return res.status(403).json({
        error: {
          message: `Access denied. Requires role: [${roles.join(', ')}]. Current role: ${user.role}`,
          field: null,
        },
      });
    }

    next();
  };
};
