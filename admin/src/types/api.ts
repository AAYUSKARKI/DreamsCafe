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
export type PaymentMethod = "CASH" | "KHALTI" | "ESEWA" | "FONEPAY";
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
  name?: string;
  menuItem?: {
    name?: string;
    image?: string;
  };
  quantity: number;
  notes?: string;
  price: string;
}

export interface OrderItemInput {
  menuItemId: string;
  quantity: number;
  notes?: string;
}

export interface PosOrderCreateInput {
  items: OrderItemInput[];
  paymentMethod: PaymentMethod;
}

export interface DeliveryOrderCreateInput {
  phone: string;
  address: string;
  items: OrderItemInput[];
  orderNote?: string;
  paymentMethod: PaymentMethod;
}

export interface OrderDiscountInput {
  discount: number;
  reason?: string;
}

export interface OrderCancelInput {
  reason?: string;
}

export interface Order {
  id: string;
  shortId: number;
  status: OrderStatus;
  source: OrderSource;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  userId: string;
  phone: string;
  address: string;
  orderNote?: string;
  processedById?: string | null;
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
  search?: string;
  sortBy?: "price" | "createdAt" | "name";
  sortOrder?: "asc" | "desc";
}

export interface MenuItemCreateInput {
  name: string;
  description: string;
  price: number;
  categoryId: string;
  image?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
}

export type MenuItemCreatePayload = MenuItemCreateInput | FormData;

export interface MenuItemUpdateInput {
  name?: string;
  description?: string;
  price?: number;
  categoryId?: string;
  image?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
}

export type MenuItemUpdatePayload = MenuItemUpdateInput | FormData;

export interface CategoryCreateInput {
  name: string;
  order?: number;
  isActive?: boolean;
}

export interface CategoryUpdateInput {
  name?: string;
  order?: number;
  isActive?: boolean;
}

export interface CategoryReorderInput {
  id: string;
  order: number;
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
