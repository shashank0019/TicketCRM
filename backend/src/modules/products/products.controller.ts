import { Request, Response, NextFunction } from 'express';
import { ProductsService } from './products.service';
import { StockMovementsService } from './stockMovements.service';
import { getPagination } from '../../utils/pagination';

export class ProductsController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProductsService.create(req.body);
      return res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async findAll(req: Request, res: Response, next: NextFunction) {
    try {
      const params = getPagination(req.query);
      const search = req.query.search as string | undefined;
      const category = req.query.category as string | undefined;
      const belowMinStock = req.query.belowMinStock === 'true';

      const result = await ProductsService.findAll(params, search, category, belowMinStock);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async findById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid product ID', field: 'id' } });
      }

      const result = await ProductsService.findById(id);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid product ID', field: 'id' } });
      }

      const result = await ProductsService.update(id, req.body);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async getStockMovements(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid product ID', field: 'id' } });
      }

      const params = getPagination(req.query);
      const result = await ProductsService.getStockMovements(id, params);
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  static async adjustStock(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: { message: 'Invalid product ID', field: 'id' } });
      }

      const createdById = req.user!.userId;
      const { quantityChanged, movementType, reason } = req.body;

      const result = await StockMovementsService.adjustStock(
        id,
        quantityChanged,
        movementType,
        reason,
        createdById
      );
      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }
}
