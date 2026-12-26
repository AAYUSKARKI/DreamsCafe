import type { MenuItem } from "./index";

export type UserRole = "ADMIN" | "CASHIER" | "USER";
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "ON_THE_WAY"
  | "COMPLETED"
  | "CANCELLED";
export type PaymentStatus = "UNPAID" | "PAID" | "REFUNDED";
export type PaymentMethod = "CASH" | "QR";
export type OrderSource = "POS" | "DELIVERY";

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface UserCreateInput {
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
}

export interface UserUpdateInput {
  name?: string;
  email?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive?: boolean;
}

export interface ForgotPasswordInput {
  email: string;
}

export interface ResetPasswordInput {
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  variantId: string | null;
  /** Snapshots taken when the order was placed */
  itemName: string;
  variantName: string | null;
  quantity: number;
  price: string;
  notes: string | null;
  createdAt: string;
}

export interface OrderItemInput {
  menuItemId: string;
  variantId?: string | null;
  quantity: number; // 1-50
  notes?: string | null; // max 200
}

export interface PosOrderCreateInput {
  items: OrderItemInput[];
  discount?: number;
  paymentMethod?: PaymentMethod; // server default: CASH
}

export interface DeliveryOrderCreateInput {
  phone: string;
  address: string;
  items: OrderItemInput[];
  orderNote?: string | null;
  paymentMethod?: PaymentMethod;
}

export interface OrderDiscountInput {
  discount: number;
  reason?: string;
}

export interface OrderCancelInput {
  reason: string; // 3-300
}

export interface OrderRefundInput {
  reason: string; // 5-300
}

export interface Order {
  id: string;
  shortId: number;
  status: OrderStatus;
  source: OrderSource;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  userId: string | null;
  phone: string | null;
  address: string | null;
  orderNote: string | null;
  processedById: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  subTotal: string;
  discount: string;
  grandTotal: string;
}

export interface OrderStatsTrendPoint {
  date: string;
  revenue: string;
  orders: number;
}

export interface TopItem {
  menuItemId: string;
  name: string;
  totalQuantity: number;
  totalRevenue: string;
}

export interface OrderStats {
  totalRevenue: string;
  revenueToday: string;
  revenueThisWeek: string;
  revenueThisMonth: string;
  trendChangePercent: number | null;
  totalOrders: number;
  ordersToday: number;
  ordersThisWeek: number;
  ordersThisMonth: number;
  byStatus: Record<OrderStatus, number>;
  byPaymentStatus: Record<PaymentStatus, number>;
  byPaymentMethod: Record<PaymentMethod, number>;
  averageOrderValue: string;
  cancellationRate: number;
  revenueTrend: OrderStatsTrendPoint[];
  topItems: TopItem[];
}

export interface HealthMemoryUsage {
  heapUsed: number;
  heapTotal: number;
  rss: number;
}

export interface HealthCpuUsage {
  user: number;
  system: number;
}

export interface HealthSystem {
  memoryStatus: string;
  cpuStatus: string;
  memoryUsage: HealthMemoryUsage;
  cpuUsage: HealthCpuUsage;
}

export interface HealthCheckItem {
  status: string;
  responseTime: string;
  error?: string;
}

export interface HealthChecks {
  database: HealthCheckItem;
}

export interface HealthCheck {
  uptime: number;
  message: string;
  timestamp: number;
  system: HealthSystem;
  checks: HealthChecks;
}

export interface DashboardCard {
  title: string;
  value: string;
  delta?: string;
  trend?: "up" | "down";
}

export interface MenuItemWithCategory extends MenuItem {
  categoryName: string;
}

export interface MenuItemFilters {
  categoryId?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
  isActive?: boolean;
  search?: string;
  sortBy?: "name" | "price" | "createdAt" | "displayOrder";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number; // max 100, server default 10
}

export interface MenuItemCreateInput {
  name: string;
  description?: string | null;
  price: number | string;
  categoryId: string;
  image?: string | null;
  isVeg?: boolean;
  isAvailable?: boolean;
  isActive?: boolean;
  displayOrder?: number;
  sku?: string | null;
  preparationTime?: number | null;
  /** On update, the full list: variants left out are deleted */
  variants?: MenuItemVariantInput[];
}

export type MenuItemCreatePayload = MenuItemCreateInput | FormData;

export type MenuItemUpdateInput = Partial<MenuItemCreateInput>;

export type MenuItemUpdatePayload = MenuItemUpdateInput | FormData;

/** Sent inside the menu item create/update request */
export interface MenuItemVariantInput {
  id?: string; // omit for a new variant
  name: string;
  price: number;
  isAvailable: boolean;
  displayOrder: number;
}

export interface CategoryCreateInput {
  name: string; // max 50
  description?: string | null;
  displayOrder?: number;
  isActive?: boolean;
}

export type CategoryUpdateInput = Partial<CategoryCreateInput>;

export interface CategoryReorderInput {
  id: string;
  displayOrder: number;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  statusCode: number;
}