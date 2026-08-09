import { prisma } from '../../config/db';
import { CustomerType, CustomerStatus, Prisma } from '@prisma/client';
import { PaginationParams, createPaginatedResponse } from '../../utils/pagination';

export class CustomersService {
  static async create(data: Omit<Prisma.CustomerUncheckedCreateInput, 'createdAt'>) {
    return prisma.customer.create({
      data,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  static async findAll(
    params: PaginationParams,
    search?: string,
    status?: CustomerStatus,
    type?: CustomerType
  ) {
    const { page, limit } = params;
    const skip = (page - 1) * limit;

    const where: Prisma.CustomerWhereInput = {};

    if (status) {
      where.status = status;
    }

    if (type) {
      where.customerType = type;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { businessName: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
        { mobile: { contains: search } },
      ];
    }

    const [total, data] = await Promise.all([
      prisma.customer.count({ where }),
      prisma.customer.findMany({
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

  static async findById(id: number) {
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
        followUps: {
          orderBy: { createdAt: 'desc' },
          include: {
            createdBy: {
              select: { id: true, name: true, email: true, role: true },
            },
          },
        },
      },
    });

    if (!customer) {
      const error: any = new Error('Customer not found');
      error.status = 404;
      throw error;
    }

    return customer;
  }

  static async update(id: number, data: Prisma.CustomerUpdateInput) {
    // Ensure customer exists
    await this.findById(id);

    return prisma.customer.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
    });
  }

  static async addFollowup(customerId: number, note: string, createdById: number) {
    // Ensure customer exists
    const customer = await this.findById(customerId);

    // Perform follow-up creation and customer update (followUpDate) in a transaction
    return prisma.$transaction(async (tx) => {
      const followUp = await tx.customerFollowUp.create({
        data: {
          customerId,
          note,
          createdById,
        },
        include: {
          createdBy: {
            select: { id: true, name: true, email: true, role: true },
          },
        },
      });

      // Automatically update the main customer follow-up date to now
      await tx.customer.update({
        where: { id: customerId },
        data: {
          followUpDate: new Date(),
        },
      });

      return followUp;
    });
  }
}
