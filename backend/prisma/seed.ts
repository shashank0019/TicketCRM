import { PrismaClient, Role, CustomerType, CustomerStatus, MovementType, ChallanStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clean existing records
  console.log('Cleaning existing data...');
  await prisma.challanItem.deleteMany();
  await prisma.challan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customerFollowUp.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  // 2. Create Users
  console.log('Seeding users...');
  const usersToSeed = [
    { name: 'System Admin', email: 'admin@portal.com', password: 'admin123', role: Role.ADMIN },
    { name: 'Sales Agent', email: 'sales@portal.com', password: 'sales123', role: Role.SALES },
    { name: 'Warehouse Mgr', email: 'warehouse@portal.com', password: 'warehouse123', role: Role.WAREHOUSE },
    { name: 'Accounts Officer', email: 'accounts@portal.com', password: 'accounts123', role: Role.ACCOUNTS },
  ];

  const seededUsers = [];
  for (const user of usersToSeed) {
    const passwordHash = await bcrypt.hash(user.password, 10);
    const dbUser = await prisma.user.create({
      data: {
        name: user.name,
        email: user.email,
        passwordHash,
        role: user.role,
      },
    });
    seededUsers.push(dbUser);
    console.log(`Created user: ${user.email} (${user.role})`);
  }

  const admin = seededUsers.find((u) => u.role === Role.ADMIN)!;
  const sales = seededUsers.find((u) => u.role === Role.SALES)!;

  // 3. Create Customers (25 entries)
  console.log('Seeding customers...');
  const seededCustomers = [];
  
  // First, three standard ones from spec
  const initialCustomers = [
    {
      name: 'Acme Wholesalers',
      mobile: '9876543210',
      email: 'acme@wholesales.com',
      businessName: 'Acme Traders Pvt Ltd',
      gstNumber: '27AAAAA1111A1Z1',
      customerType: CustomerType.WHOLESALE,
      address: 'Industrial Area Phase 2, Mumbai, MH',
      status: CustomerStatus.ACTIVE,
      createdById: admin.id,
      notes: 'Reliable wholesale client. Standard payment terms.',
      followUpDate: null
    },
    {
      name: 'John Doe Retailer',
      mobile: '8765432109',
      email: 'johndoe@gmail.com',
      businessName: 'Doe Corner Store',
      gstNumber: null,
      customerType: CustomerType.RETAIL,
      address: 'Main Street Mall, Pune, MH',
      status: CustomerStatus.LEAD,
      createdById: sales.id,
      notes: 'New retail lead. Contacted via phone call.',
      followUpDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // Overdue follow-up (2 days ago)
    },
    {
      name: 'Apex Distributors',
      mobile: '7654321098',
      email: 'contact@apexdist.com',
      businessName: 'Apex Logistics & Distribution',
      gstNumber: '07AAAAA2222B1Z2',
      customerType: CustomerType.DISTRIBUTOR,
      address: 'Okhla Phase 3, New Delhi, DL',
      status: CustomerStatus.ACTIVE,
      createdById: admin.id,
      notes: 'Key distributor for north zone.',
      followUpDate: null
    },
  ];

  for (const c of initialCustomers) {
    const dbCust = await prisma.customer.create({ data: c });
    seededCustomers.push(dbCust);
  }

  // Generate 9 more for pagination testing (total 12)
  for (let i = 4; i <= 12; i++) {
    const isOverdue = i % 5 === 0;
    const followUpDate = isOverdue
      ? new Date(Date.now() - (i % 3) * 24 * 60 * 60 * 1000) // Today or in past
      : null;
      
    const dbCust = await prisma.customer.create({
      data: {
        name: `Contact Agent ${i}`,
        mobile: `98123450${String(i).padStart(2, '0')}`,
        email: `partner${i}@portalcorp.com`,
        businessName: `Commercial Solutions ${i}`,
        gstNumber: i % 2 === 0 ? `09ABCDS${2000 + i}C1Z3` : null,
        customerType: i % 3 === 0 ? CustomerType.WHOLESALE : (i % 3 === 1 ? CustomerType.RETAIL : CustomerType.DISTRIBUTOR),
        status: i % 4 === 0 ? CustomerStatus.INACTIVE : (i % 4 === 1 ? CustomerStatus.LEAD : CustomerStatus.ACTIVE),
        address: `Business Zone Sector ${i % 5}, Building ${100 + i}, Tech City`,
        createdById: i % 2 === 0 ? admin.id : sales.id,
        notes: `Seeded partner ${i} for pagination demonstration.`,
        followUpDate
      }
    });
    seededCustomers.push(dbCust);
  }
  console.log(`Successfully seeded ${seededCustomers.length} customers.`);

  // Seeding initial customer follow-ups
  console.log('Seeding customer follow-ups...');
  await prisma.customerFollowUp.create({
    data: {
      customerId: seededCustomers[1].id,
      note: 'Initial phone call completed. Customer requested catalog.',
      createdById: sales.id,
    },
  });

  // 4. Create Products (25 entries)
  console.log('Seeding products and stock logs...');
  const initialProducts = [
    {
      name: 'Heavy Steel Pipe (2 inch)',
      sku: 'ST-PIPE-001',
      category: 'Construction',
      unitPrice: 125.5,
      minStockAlert: 50,
      warehouseLocation: 'Shelf A-12',
      initialStock: 120,
    },
    {
      name: 'Copper Wiring Roll (100m)',
      sku: 'CP-WIRE-002',
      category: 'Electrical',
      unitPrice: 48.0,
      minStockAlert: 200,
      warehouseLocation: 'Shelf B-04',
      initialStock: 350,
    },
    {
      name: 'LED Industrial Bulb (40W)',
      sku: 'LED-BULB-003',
      category: 'Electrical',
      unitPrice: 15.75,
      minStockAlert: 15,
      warehouseLocation: 'Shelf C-01',
      initialStock: 8, // Below min stock alert!
    },
  ];

  const seededProducts = [];
  
  // Create first 3 products
  for (const prod of initialProducts) {
    const { initialStock, ...prodData } = prod;
    const dbProduct = await prisma.product.create({
      data: { ...prodData, currentStock: 0 }
    });
    seededProducts.push({ dbProduct, initialStock });
  }

  // Generate 9 more products (total 12)
  const categories = ['Construction', 'Electrical', 'Plumbing', 'Safety', 'Hardware'];
  for (let i = 4; i <= 12; i++) {
    const category = categories[i % categories.length];
    const initialStock = i % 5 === 0 ? 5 : 20 + i * 8; // Some will have very low stock (5)
    const minStockAlert = i % 5 === 0 ? 20 : 15;
    
    const dbProduct = await prisma.product.create({
      data: {
        name: `Industrial Component ${i}`,
        sku: `IC-PART-0${String(i).padStart(2, '0')}`,
        category,
        unitPrice: Math.round((20 + i * 3.5) * 100) / 100,
        minStockAlert,
        warehouseLocation: `Zone ${String.fromCharCode(65 + (i % 5))}-${String(i).padStart(2, '0')}`,
        currentStock: 0,
      }
    });
    seededProducts.push({ dbProduct, initialStock });
  }

  // Perform transaction adjustments to register initial stock log records
  for (const item of seededProducts) {
    const { dbProduct, initialStock } = item;
    if (initialStock > 0) {
      await prisma.$transaction(
        async (tx) => {
          await tx.stockMovement.create({
            data: {
              productId: dbProduct.id,
              quantityChanged: initialStock,
              movementType: MovementType.IN,
              reason: 'Initial Seeding Restock',
              createdById: admin.id,
            },
          });

          await tx.product.update({
            where: { id: dbProduct.id },
            data: { currentStock: initialStock },
          });
        },
        {
          maxWait: 15000,
          timeout: 30000,
        }
      );
    }
    console.log(`Created product: ${dbProduct.name} (SKU: ${dbProduct.sku}, Stock: ${initialStock})`);
  }
  console.log(`Successfully seeded ${seededProducts.length} products.`);

  // 5. Create Challans (7 entries)
  console.log('Seeding sales challans...');
  const allDbProducts = await prisma.product.findMany();
  for (let i = 1; i <= 7; i++) {
    const customer = seededCustomers[i % seededCustomers.length];
    const prod1 = allDbProducts[i % allDbProducts.length];
    const prod2 = allDbProducts[(i + 3) % allDbProducts.length];
    const qty1 = 2 + (i % 3);
    const qty2 = 1 + (i % 2);
    
    const challanNumber = `CH-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(i).padStart(4, '0')}`;
    const status = i % 3 === 0 ? ChallanStatus.CONFIRMED : (i % 3 === 1 ? ChallanStatus.CANCELLED : ChallanStatus.DRAFT);
    
    await prisma.challan.create({
      data: {
        challanNumber,
        customerId: customer.id,
        totalQuantity: qty1 + qty2,
        status,
        createdById: i % 2 === 0 ? admin.id : sales.id,
        items: {
          create: [
            {
              productId: prod1.id,
              name: prod1.name,
              sku: prod1.sku,
              unitPrice: prod1.unitPrice,
              quantity: qty1,
            },
            {
              productId: prod2.id,
              name: prod2.name,
              sku: prod2.sku,
              unitPrice: prod2.unitPrice,
              quantity: qty2,
            }
          ]
        }
      }
    });
  }
  console.log('Successfully seeded sales challans.');

  console.log('✅ Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
