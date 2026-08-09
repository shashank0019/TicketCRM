import { Request, Response, NextFunction } from 'express';
import { CustomersService } from './customers.service';
import { getPagination } from '../../utils/pagination';
import { CustomerStatus, CustomerType } from '@prisma/client';

export class CustomersController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const createdById = req.user!.userId;
      const result = await CustomersService.create({
        ...req.body,
        createdById,
      });
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const params = getPagination(req.query);
      const search = req.query.search as string | undefined;
      const status = req.query.status as CustomerStatus | undefined;
      const type = req.query.type as CustomerType | undefined;

      const result = await CustomersService.findAll(params, search, status, type);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid customer ID', field: 'id' } });
      }

      const result = await CustomersService.findById(id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid customer ID', field: 'id' } });
      }

      const result = await CustomersService.update(id, req.body);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async addFollowup(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid customer ID', field: 'id' } });
      }

      const createdById = req.user!.userId;
      const { note } = req.body;

      const result = await CustomersService.addFollowup(id, note, createdById);
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }
}
