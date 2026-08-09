import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, password, role } = req.body;
      const result = await AuthService.register({
        name,
        email,
        passwordHash: password,
        role,
      });
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.login({
        email,
        passwordHash: password,
      });
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
