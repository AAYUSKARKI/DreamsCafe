import type { Order as ApiOrder, OrderItem as ApiOrderItem } from "./api";

export type DateFilter = "Today" | "Yesterday" | "Last 7 Days";

export interface OrderItem {
  name: string;
  variantName: string | null;
  qty: number;
  price: number;
  notes: string | null;
}

export interface Order
  extends Pick<
    ApiOrder,
    | "id"
    | "shortId"
    | "status"
    | "createdAt"
    | "source"
    | "paymentMethod"
    | "paymentStatus"
    | "orderNote"
  > {
  items: OrderItem[];
  subTotal: number;
  discount: number;
  total: number;
}

const toItem = (i: ApiOrderItem): OrderItem => ({
  name: i.itemName,
  variantName: i.variantName,
  qty: i.quantity,
  price: Number(i.price),
  notes: i.notes,
});

export const toDashboardOrder = (o: ApiOrder): Order => ({
  id: o.id,
  shortId: o.shortId,
  status: o.status,
  createdAt: o.createdAt,
  source: o.source,
  paymentMethod: o.paymentMethod,
  paymentStatus: o.paymentStatus,
  orderNote: o.orderNote,
  items: o.items.map(toItem),
  subTotal: Number(o.subTotal),
  discount: Number(o.discount),
  total: Number(o.grandTotal),
});