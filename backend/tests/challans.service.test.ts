import { prisma } from '../src/config/db';
import { ChallansService } from '../src/modules/challans/challans.service';
import { ProductsService } from '../src/modules/products/products.service';
import { CustomersService } from '../src/modules/customers/customers.service';
import { Role, CustomerStatus, CustomerType, ChallanStatus, MovementType } from '@prisma/client';
import bcrypt from 'bcryptjs';

jest.setTimeout(90000);

describe('Challans Service Integration Tests', () => {
  let testUser: any;
  let testCustomer: any;
  let testProduct1: any;
  let testProduct2: any;

  beforeAll(async () => {
    jest.setTimeout(90000);
    // 1. Clean up residual test data in concurrent dependency-ordered batches
    await Promise.all([
      prisma.challanItem.deleteMany({ where: { challan: { createdBy: { email: 'testagent@portal.com' } } } }),
      prisma.stockMovement.deleteMany({ where: { createdBy: { email: 'testagent@portal.com' } } }),
      prisma.customerFollowUp.deleteMany({ where: { createdBy: { email: 'testagent@portal.com' } } }),
    ]);

    await Promise.all([
      prisma.challan.deleteMany({ where: { createdBy: { email: 'testagent@portal.com' } } }),
      prisma.customer.deleteMany({ where: { createdBy: { email: 'testagent@portal.com' } } }),
      prisma.product.deleteMany({ where: { sku: { in: ['TEST-SKU-001', 'TEST-SKU-002'] } } }),
    ]);

    await prisma.user.deleteMany({ where: { email: 'testagent@portal.com' } });

    // 2. Setup test accounts/catalog
    const hash = await bcrypt.hash('testpass', 10);
    testUser = await prisma.user.create({
      data: {
        name: 'Test Agent',
        email: 'testagent@portal.com',
        passwordHash: hash,
        role: Role.ADMIN,
      },
    });

    testCustomer = await prisma.customer.create({
      data: {
        name: 'Test Retailer',
        mobile: '1234567890',
        email: 'test@retail.com',
        businessName: 'Test Biz Ltd',
        customerType: CustomerType.RETAIL,
        status: CustomerStatus.ACTIVE,
        address: 'Test Address 123',
        createdById: testUser.id,
      },
    });
  });

  afterAll(async () => {
    // Cleanup everything
    if (testUser) {
      await Promise.all([
        prisma.challanItem.deleteMany({ where: { challan: { createdById: testUser.id } } }),
        prisma.stockMovement.deleteMany({ where: { createdById: testUser.id } }),
      ]);
      await prisma.challan.deleteMany({ where: { createdById: testUser.id } });
    }
    await prisma.product.deleteMany({ where: { sku: { in: ['TEST-SKU-001', 'TEST-SKU-002'] } } });
    if (testCustomer) {
      await prisma.customerFollowUp.deleteMany({ where: { customerId: testCustomer.id } });
      await prisma.customer.deleteMany({ where: { id: testCustomer.id } });
    }
    if (testUser) {
      await prisma.user.deleteMany({ where: { id: testUser.id } });
    }
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    jest.setTimeout(90000);
    // Re-create products before each test - clean up tables in reverse relation order
    await prisma.challanItem.deleteMany({ where: { challan: { createdById: testUser.id } } });
    await prisma.challan.deleteMany({ where: { createdById: testUser.id } });
    await prisma.stockMovement.deleteMany({ where: { createdById: testUser.id } });
    await prisma.product.deleteMany({ where: { sku: { in: ['TEST-SKU-001', 'TEST-SKU-002'] } } });

    testProduct1 = await prisma.product.create({
      data: {
        name: 'Test Product 1',
        sku: 'TEST-SKU-001',
        category: 'Testing',
        unitPrice: 10.0,
        currentStock: 10, // Stock is 10
        minStockAlert: 2,
        warehouseLocation: 'Test Bay A',
      },
    });

    testProduct2 = await prisma.product.create({
      data: {
        name: 'Test Product 2',
        sku: 'TEST-SKU-002',
        category: 'Testing',
        unitPrice: 20.0,
        currentStock: 5, // Stock is 5
        minStockAlert: 1,
        warehouseLocation: 'Test Bay B',
      },
    });
  });

  test('confirm() fails with 409 and rolls back if stock is insufficient', async () => {
    // Create draft challan: Product 1 requires 5 units (OK), Product 2 requires 10 units (insufficient: available is 5)
    const draft = await ChallansService.create({
      customerId: testCustomer.id,
      createdById: testUser.id,
      items: [
        { productId: testProduct1.id, quantity: 5 },
        { productId: testProduct2.id, quantity: 10 },
      ],
    });

    expect(draft.status).toBe(ChallanStatus.DRAFT);

    // Act & Assert
    await expect(ChallansService.confirm(draft.id, testUser.id)).rejects.toThrow(
      /Insufficient stock/
    );

    // Verify draft status has NOT changed
    const freshDraft = await prisma.challan.findUnique({ where: { id: draft.id } });
    expect(freshDraft?.status).toBe(ChallanStatus.DRAFT);

    // Verify NO stock was deducted (both products remain unchanged)
    const p1 = await prisma.product.findUnique({ where: { id: testProduct1.id } });
    const p2 = await prisma.product.findUnique({ where: { id: testProduct2.id } });
    expect(p1?.currentStock).toBe(10);
    expect(p2?.currentStock).toBe(5);

    // Verify NO stock movements were logged
    const movements = await prisma.stockMovement.findMany({
      where: { createdById: testUser.id },
    });
    expect(movements.length).toBe(0);
  });

  test('confirm() succeeds and deducts stock when quantities are sufficient', async () => {
    // Create draft: Product 1 needs 5 units, Product 2 needs 3 units (both sufficient)
    const draft = await ChallansService.create({
      customerId: testCustomer.id,
      createdById: testUser.id,
      items: [
        { productId: testProduct1.id, quantity: 5 },
        { productId: testProduct2.id, quantity: 3 },
      ],
    });

    // Act
    const confirmed = await ChallansService.confirm(draft.id, testUser.id);
    expect(confirmed.status).toBe(ChallanStatus.CONFIRMED);

    // Verify stock is deducted
    const p1 = await prisma.product.findUnique({ where: { id: testProduct1.id } });
    const p2 = await prisma.product.findUnique({ where: { id: testProduct2.id } });
    expect(p1?.currentStock).toBe(5);  // 10 - 5 = 5
    expect(p2?.currentStock).toBe(2);  // 5 - 3 = 2

    // Verify stock movements were created (2 OUT records)
    const movements = await prisma.stockMovement.findMany({
      where: { createdById: testUser.id },
      orderBy: { createdAt: 'asc' },
    });
    expect(movements.length).toBe(2);
    expect(movements[0].movementType).toBe(MovementType.OUT);
    expect(movements[0].quantityChanged).toBe(5);
    expect(movements[1].movementType).toBe(MovementType.OUT);
    expect(movements[1].quantityChanged).toBe(3);
  });
});
