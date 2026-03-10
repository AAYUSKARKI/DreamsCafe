// Type definitions
export interface User {
  id: string;
  role: 'admin' | 'cashier';
  name: string;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
}

export interface Order {
  id: string;
  items: MenuItem[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
}