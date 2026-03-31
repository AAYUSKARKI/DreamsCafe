// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  statusCode?: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ==================== Category Types ====================
export interface Category {
  id: string;
  name: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryInput {
  name: string;
}

export interface UpdateCategoryInput {
  name?: string;
}

// ==================== Menu Item Types ====================
export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  price: string | number;
  image: string;
  isVeg: boolean;
  isAvailable: boolean;
  categoryId: string;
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
  categoryId?: string;
  isVeg?: boolean;
  isAvailable?: boolean;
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

export type PaymentMethod = 'CASH' | 'KHALTI' | 'ESEWA' | 'FONEPAY';

export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED';

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  quantity: number;
  price: string;
  notes: string | null;
  menuItem?: {
    id: string;
    name: string;
    image: string;
    isVeg: boolean;
    category?: {
      name: string;
    };
  };
}

export interface OrderItemRequest {
  menuItemId: string;
  quantity: number;
  notes?: string;
}

export interface Order {
  id: string;
  shortId: number;
  status: OrderStatus;
  subTotal: string;
  discount: string;
  grandTotal: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  userId: string;
  phone: string;
  address: string;
  orderNote: string | null;
  processedById: string | null;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderInput {
  phone: string;
  address: string;
  orderNote?: string;
  paymentMethod: PaymentMethod;
  items: OrderItemRequest[];
}

export interface OrderFilters {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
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
  role: string;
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
  addedAt?: string;
  description?: string;
}

export interface Cart {
  items: CartItem[];
  itemCount: number;
  subtotal: string;
}
