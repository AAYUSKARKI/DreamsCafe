// Type definitions
export interface User {
  id: string;
  role: 'admin' | 'cashier';
  name: string;
}

export interface Category {
  id: string
  name: string
  order: number
  createdAt: string
  updatedAt: string
}

export interface MenuItem {
  id: string
  name: string
  description: string
  price: number | string
  image: string
  isVeg: boolean
  isAvailable: boolean
  categoryId: string
  category: Category
}

export interface Order {
  id: string;
  items: MenuItem[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
}