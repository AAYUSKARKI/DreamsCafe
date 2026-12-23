// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  statusCode?: number;
}

// Payload of a paginated endpoint; use as ApiResponse<Paginated<Order>>
export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Dates arrive as ISO strings and money as decimal strings.

// ==================== Category Types ====================
export interface Category {
  id: string;
  name: string;
  description: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryInput {
  name: string;
  description?: string;
}

export interface UpdateCategoryInput {
  name?: string;
  description?: string;
}

// ==================== Menu Item Types ====================
export interface MenuItemVariant {
  id: string;
  menuItemId: string;
  name: string;
  price: string;
  isAvailable: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: string; // used when no variant is selected
  image: string | null;
  isVeg: boolean;
  isAvailable: boolean;
  isActive: boolean;
  displayOrder: number;
  sku: string | null;
  preparationTime: number | null;
  categoryId: string;
  variants: MenuItemVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface MenuItemInput {
  name: string;
  description?: string | null;
  price: number;
  isVeg?: boolean;
  isAvailable?: boolean;
  categoryId: string;
}

export interface MenuItemFilters {
  page?: number;
  limit?: number;
  categoryId?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
  isActive?: boolean;
  search?: string;
  sortBy?: 'name' | 'price' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

// ==================== Order Types ====================
export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'ON_THE_WAY'
  | 'COMPLETED'
  | 'CANCELLED';

export type PaymentMethod = 'CASH' | 'QR';

export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export type OrderSource = 'DELIVERY' | 'POS';

export interface OrderUser {
  id: string;
  name: string;
  email?: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  variantId: string | null;
  itemName: string; // name at the time of ordering
  variantName: string | null;
  quantity: number;
  price: string; // unit price
  notes: string | null;
  createdAt: string;
  // Only some endpoints include this, with different fields
  menuItem?: {
    id?: string;
    name: string;
    image: string | null;
    isVeg?: boolean;
    category?: {
      name: string;
    };
  };
}

export interface OrderItemRequest {
  menuItemId: string;
  variantId?: string | null;
  quantity: number;
  notes?: string | null;
}

export interface Order {
  id: string;
  shortId: number;
  status: OrderStatus;
  source: OrderSource;
  subTotal: string;
  discount: string;
  grandTotal: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  userId: string | null; // null for POS orders
  phone: string | null;
  address: string | null;
  orderNote: string | null;
  processedById: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
  // Only some endpoints include these
  user?: OrderUser | null;
  processedBy?: OrderUser | null;
}

export interface CreateOrderInput {
  phone: string;
  address: string;
  orderNote?: string | null;
  paymentMethod?: PaymentMethod;
  items: OrderItemRequest[];
}

export interface CreatePosOrderInput {
  paymentMethod?: PaymentMethod;
  items: OrderItemRequest[];
}

export interface UpdateOrderStatusInput {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  processedById?: string;
}

export interface ApplyDiscountInput {
  discount: number;
  reason?: string;
}

export interface OrderFilters {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  source?: OrderSource;
  userId?: string;
  search?: string;
  from?: string;
  to?: string;
  sortBy?: 'createdAt' | 'grandTotal' | 'shortId' | 'status';
  sortOrder?: 'asc' | 'desc';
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
  revenueTrend: { date: string; revenue: string; orders: number }[];
  topItems: {
    menuItemId: string;
    name: string;
    totalQuantity: number;
    totalRevenue: string;
  }[];
}

// ==================== Auth Types ====================
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordFormData {
  email: string;
}

export interface ResetPasswordFormData {
  password: string;
}

export interface ChangePasswordFormData {
  currentPassword: string;
  newPassword: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'ADMIN' | 'CASHIER' | 'USER';
}

// ==================== Cart/Product Types (Legacy - for compatibility) ====================
export interface Product {
  id: string;
  image: string;
  name: string;
  price: string;
  description: string;
  badge?: string;
  rating?: number;
  category?: string;
  inStock?: boolean;
  detailedDescription?: string;
  veg?: boolean;
}

export interface ProductCategory {
  id?: string;
  icon: string;
  label: string;
  active?: boolean;
}

export interface Feature {
  id?: string;
  icon: string;
  title: string;
  description: string;
}

export interface OrderItemLegacy {
  id: string;
  image: string;
  name: string;
  options?: string;
  price: string;
  quantity: number;
}

export interface OrderLegacy {
  id: string;
  items: OrderItemLegacy[];
  status: OrderStatusLegacy;
  subtotal: string;
  tax: string;
  delivery: string;
  total: string;
  createdAt?: string;
  estimatedDelivery?: string;
}

export type OrderStatusLegacy = 
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface CartItem extends OrderItemLegacy {
  // id identifies the cart line; these two are what the API needs
  menuItemId: string;
  variantId: string | null;
  addedAt?: string;
  description?: string;
}

export interface Cart {
  items: CartItem[];
  itemCount: number;
  subtotal: string;
}