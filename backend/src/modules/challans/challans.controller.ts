import { Request, Response, NextFunction } from 'express';
import { ChallansService } from './challans.service';
import { getPagination } from '../../utils/pagination';
import { ChallanStatus } from '@prisma/client';

export class ChallansController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const createdById = req.user!.userId;
      const { customerId, items } = req.body;

      const result = await ChallansService.create({
        customerId,
        items,
        createdById,
      });
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid challan ID', field: 'id' } });
      }

      const result = await ChallansService.update(id, req.body);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async confirm(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid challan ID', field: 'id' } });
      }

      const createdById = req.user!.userId;
      const result = await ChallansService.confirm(id, createdById);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid challan ID', field: 'id' } });
      }

      const createdById = req.user!.userId;
      const result = await ChallansService.cancel(id, createdById);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const params = getPagination(req.query);
      const status = req.query.status as ChallanStatus | undefined;
      const customerId = req.query.customerId ? parseInt(req.query.customerId as string, 10) : undefined;

      const result = await ChallansService.findAll(params, status, customerId);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid challan ID', field: 'id' } });
      }

      const result = await ChallansService.findById(id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
