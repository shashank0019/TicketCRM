export enum Role {
  ADMIN = 'ADMIN',
  SALES = 'SALES',
  WAREHOUSE = 'WAREHOUSE',
  ACCOUNTS = 'ACCOUNTS',
}

export enum CustomerType {
  RETAIL = 'RETAIL',
  WHOLESALE = 'WHOLESALE',
  DISTRIBUTOR = 'DISTRIBUTOR',
}

export enum CustomerStatus {
  LEAD = 'LEAD',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

export enum MovementType {
  IN = 'IN',
  OUT = 'OUT',
}

export enum ChallanStatus {
  DRAFT = 'DRAFT',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Customer {
  id: number;
  name: string;
  mobile: string;
  email: string;
  businessName: string;
  gstNumber: string | null;
  customerType: CustomerType;
  address: string;
  status: CustomerStatus;
  followUpDate: string | null;
  notes: string | null;
  createdById: number;
  createdAt: string;
  createdBy?: Partial<User>;
  followUps?: CustomerFollowUp[];
}

export interface CustomerFollowUp {
  id: number;
  customerId: number;
  note: string;
  createdById: number;
  createdAt: string;
  createdBy?: Partial<User>;
}

export interface Product {
  id: number;
  name: string;
  sku: string;
  category: string;
  unitPrice: number;
  currentStock: number;
  minStockAlert: number;
  warehouseLocation: string;
  createdAt: string;
}

export interface StockMovement {
  id: number;
  productId: number;
  quantityChanged: number;
  movementType: MovementType;
  reason: string;
  createdById: number;
  createdAt: string;
  createdBy?: Partial<User>;
  product?: Partial<Product>;
}

export interface Challan {
  id: number;
  challanNumber: string;
  customerId: number;
  totalQuantity: number;
  status: ChallanStatus;
  createdById: number;
  createdAt: string;
  customer: Customer;
  createdBy?: Partial<User>;
  items?: ChallanItem[];
}

export interface ChallanItem {
  id: number;
  challanId: number;
  productId: number;
  name: string;
  sku: string;
  unitPrice: number;
  quantity: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
