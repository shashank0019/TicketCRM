import { prisma } from '../../config/db';
import { Prisma } from '@prisma/client';
import { PaginationParams, createPaginatedResponse } from '../../utils/pagination';

export class ProductsService {
  static async create(data: Prisma.ProductCreateInput) {
    return prisma.product.create({
      data,
    });
  }

  static async findAll(
    params: PaginationParams,
    search?: string,
    category?: string,
    belowMinStock?: boolean
  ) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {};

    if (category) {
      where.category = { equals: category, mode: 'insensitive' };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (belowMinStock) {
      // In Prisma 5.x, you can compare two fields using prisma.model.fields
      where.currentStock = {
        lt: prisma.product.fields.minStockAlert,
      };
    }

    const [total, data] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return createPaginatedResponse(data, total, params);
  }

  static async findById(id: number) {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      const error: any = new Error('Product not found');
      error.status = 404;
      throw error;
    }

    return product;
  }

  static async update(id: number, data: Prisma.ProductUpdateInput) {
    await this.findById(id);

    return prisma.product.update({
      where: { id },
      data,
    });
  }

  static async getStockMovements(productId: number, params: PaginationParams) {
    await this.findById(productId);

    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where = { productId };

    const [total, data] = await Promise.all([
      prisma.stockMovement.count({ where }),
      prisma.stockMovement.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      }),
    ]);

    return createPaginatedResponse(data, total, params);
  }
}
