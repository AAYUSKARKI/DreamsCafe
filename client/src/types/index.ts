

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

export interface OrderItem {
  id: string;
  image: string;
  name: string;
  options?: string;
  price: string;
  quantity: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  status: OrderStatus;
  subtotal: string;
  tax: string;
  delivery: string;
  total: string;
  createdAt?: string;
  estimatedDelivery?: string;
}

export type OrderStatus = 
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'ready'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';


export interface Review {
  id: string | number;
  name: string;
  rating: number;
  comment: string;
  date: string;
}


export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}


export interface ProductQueryParams {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price' | 'name' | 'rating' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}



export interface CartItem extends OrderItem {
  addedAt?: string;
}

export interface Cart {
  items: CartItem[];
  itemCount: number;
  subtotal: string;
}
