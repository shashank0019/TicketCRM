import { prisma } from '../../config/db';
import { ChallanStatus, MovementType, Prisma } from '@prisma/client';
import { PaginationParams, createPaginatedResponse } from '../../utils/pagination';
import { generateChallanNumber } from '../../utils/generateChallanNumber';
import { StockMovementsService } from '../products/stockMovements.service';

export class ChallansService {
  static async create(data: { customerId: number; items: { productId: number; quantity: number }[]; createdById: number }) {
    const { customerId, items, createdById } = data;

    // Validate customer exists
    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      const error: any = new Error('Customer not found');
      error.status = 404;
      throw error;
    }

    // Resolve products details to create snapshots
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      const error: any = new Error('One or more products were not found in the catalog');
      error.status = 404;
      throw error;
    }

    const productMap = new Map(products.map((p) => [p.id, p]));

    return prisma.$transaction(async (tx) => {
      // Generate challan number
      const challanNumber = await generateChallanNumber(tx);

      let totalQuantity = 0;
      const challanItemsData = items.map((item) => {
        const product = productMap.get(item.productId)!;
        totalQuantity += item.quantity;
        return {
          productId: item.productId,
          name: product.name,
          sku: product.sku,
          unitPrice: product.unitPrice,
          quantity: item.quantity,
        };
      });

      return tx.challan.create({
        data: {
          challanNumber,
          customerId,
          totalQuantity,
          status: ChallanStatus.DRAFT,
          createdById,
          items: {
            create: challanItemsData,
          },
        },
        include: {
          customer: true,
          items: true,
        },
      });
    }, {
      maxWait: 15000,
      timeout: 30000,
    });
  }

  static async update(
    id: number,
    data: { customerId?: number; items?: { productId: number; quantity: number }[] }
  ) {
    const { customerId, items } = data;

    // Verify draft exists
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!challan) {
      const error: any = new Error('Challan not found');
      error.status = 404;
      throw error;
    }

    if (challan.status !== ChallanStatus.DRAFT) {
      const error: any = new Error('Only DRAFT challans can be edited');
      error.status = 409;
      throw error;
    }

    if (customerId) {
      const customer = await prisma.customer.findUnique({ where: { id: customerId } });
      if (!customer) {
        const error: any = new Error('Customer not found');
        error.status = 404;
        throw error;
      }
    }

    return prisma.$transaction(async (tx) => {
      // If items are modified, replace snapshots and recalculate quantity
      if (items) {
        // Resolve products details to create snapshots
        const productIds = items.map((i) => i.productId);
        const products = await tx.product.findMany({
          where: { id: { in: productIds } },
        });

        if (products.length !== productIds.length) {
          const error: any = new Error('One or more products were not found in the catalog');
          error.status = 404;
          throw error;
        }

        const productMap = new Map(products.map((p) => [p.id, p]));

        // Clear existing line items
        await tx.challanItem.deleteMany({ where: { challanId: id } });

        let totalQuantity = 0;
        const newItemsData = items.map((item) => {
          const product = productMap.get(item.productId)!;
          totalQuantity += item.quantity;
          return {
            challanId: id,
            productId: item.productId,
            name: product.name,
            sku: product.sku,
            unitPrice: product.unitPrice,
            quantity: item.quantity,
          };
        });

        await tx.challanItem.createMany({
          data: newItemsData,
        });

        return tx.challan.update({
          where: { id },
          data: {
            customerId: customerId || challan.customerId,
            totalQuantity,
          },
          include: {
            customer: true,
            items: true,
          },
        });
      } else {
        // Just customerId edit
        return tx.challan.update({
          where: { id },
          data: {
            customerId: customerId || challan.customerId,
          },
          include: {
            customer: true,
            items: true,
          },
        });
      }
    }, {
      maxWait: 15000,
      timeout: 30000,
    });
  }

  static async confirm(id: number, createdById: number) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!challan) {
      const error: any = new Error('Challan not found');
      error.status = 404;
      throw error;
    }

    if (challan.status !== ChallanStatus.DRAFT) {
      const error: any = new Error('Only DRAFT challans can be confirmed');
      error.status = 409;
      throw error;
    }

    return prisma.$transaction(async (tx) => {
      // 1. Double check stock for all items
      const productIds = challan.items.map((item) => item.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
      });
      const productMap = new Map(products.map((p) => [p.id, p]));

      const insufficientStockItems: string[] = [];
      for (const item of challan.items) {
        const product = productMap.get(item.productId);
        if (!product || product.currentStock < item.quantity) {
          const name = product ? product.name : `Product ID ${item.productId}`;
          const current = product ? product.currentStock : 0;
          insufficientStockItems.push(`"${name}" (Available: ${current}, Required: ${item.quantity})`);
        }
      }

      // If any items are short, abort confirmation
      if (insufficientStockItems.length > 0) {
        const error: any = new Error(
          `Insufficient stock for confirmation: ${insufficientStockItems.join(', ')}`
        );
        error.status = 409;
        throw error;
      }

      // 2. Perform stock deductions via stock movements (single choke point)
      for (const item of challan.items) {
        await StockMovementsService.adjustStock(
          item.productId,
          item.quantity,
          MovementType.OUT,
          `Challan Confirmation: ${challan.challanNumber}`,
          createdById,
          tx
        );
      }

      // 3. Mark challan as confirmed
      return tx.challan.update({
        where: { id },
        data: {
          status: ChallanStatus.CONFIRMED,
        },
        include: {
          customer: true,
          items: true,
        },
      });
    }, {
      maxWait: 15000,
      timeout: 30000,
    });
  }

  static async cancel(id: number, createdById: number) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!challan) {
      const error: any = new Error('Challan not found');
      error.status = 404;
      throw error;
    }

    if (challan.status === ChallanStatus.CANCELLED) {
      const error: any = new Error('Challan is already cancelled');
      error.status = 409;
      throw error;
    }

    // Cancel logic
    return prisma.$transaction(async (tx) => {
      // If confirmed, reverse the stock movements (restocking)
      if (challan.status === ChallanStatus.CONFIRMED) {
        for (const item of challan.items) {
          await StockMovementsService.adjustStock(
            item.productId,
            item.quantity,
            MovementType.IN,
            `Challan Cancelled: ${challan.challanNumber}`,
            createdById,
            tx
          );
        }
      }

      return tx.challan.update({
        where: { id },
        data: {
          status: ChallanStatus.CANCELLED,
        },
        include: {
          customer: true,
          items: true,
        },
      });
    }, {
      maxWait: 15000,
      timeout: 30000,
    });
  }

  static async findAll(params: PaginationParams, status?: ChallanStatus, customerId?: number) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.ChallanWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (customerId) {
      where.customerId = customerId;
    }

    const [total, data] = await Promise.all([
      prisma.challan.count({ where }),
      prisma.challan.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: true,
          createdBy: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      }),
    ]);

    return createPaginatedResponse(data, total, params);
  }

  static async findById(id: number) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: {
        customer: true,
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
        items: true,
      },
    });

    if (!challan) {
      const error: any = new Error('Challan not found');
      error.status = 404;
      throw error;
    }

    return challan;
  }
}
