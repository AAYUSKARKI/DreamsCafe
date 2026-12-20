export type DateFilter = "Today" | "Yesterday" | "Last 7 Days";

export interface OrderItem {
  name: string;
  qty: number;
}

export interface Order {
  id: string;
  shortId: number;
  items: OrderItem[];
  status: string;
  createdAt: string;
  source: string;
  total: number;
}
