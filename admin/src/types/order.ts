import type { Order as ApiOrder, OrderItem as ApiOrderItem } from "./api";

export type DateFilter = "Today" | "Yesterday" | "Last 7 Days";

export interface OrderItem {
  name: string;
  variantName: string | null;
  qty: number;
}

export interface Order
  extends Pick<ApiOrder, "id" | "shortId" | "status" | "createdAt" | "source"> {
  items: OrderItem[];
  total: number;
}

const toItem = (i: ApiOrderItem): OrderItem => ({
  name: i.itemName,
  variantName: i.variantName,
  qty: i.quantity,
});

export const toDashboardOrder = (o: ApiOrder): Order => ({
  id: o.id,
  shortId: o.shortId,
  status: o.status,
  createdAt: o.createdAt,
  source: o.source,
  items: o.items.map(toItem),
  total: Number(o.grandTotal),
});