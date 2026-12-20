import apiClient from "./client";
import type {
  ApiResponse,
  Order,
  OrderStatus,
  OrderSource,
  PaymentStatus,
  PaymentMethod,
  Paginated,
  DeliveryOrderCreateInput,
  PosOrderCreateInput,
  OrderStats,
  OrderDiscountInput,
  OrderCancelInput,
} from "../../types/api";

type OrderFilters = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  source?: OrderSource;
  paymentStatus?: PaymentStatus;
  paymentMethod?: PaymentMethod;
  userId?: string;
  search?: string;
  from?: string;
  to?: string;
  sortBy?: "createdAt" | "grandTotal" | "status" | "paymentStatus";
  sortOrder?: "asc" | "desc";
};

export const ordersApi = {
  list: async (filters?: OrderFilters) => {
    const { data } = await apiClient.get<ApiResponse<Paginated<Order>>>(
      "/orders",
      { params: filters }
    );
    return data.data;
  },
  getById: async (id: string) => {
    const { data } = await apiClient.get<ApiResponse<Order>>(
      `/orders/${id}`
    );
    return data.data;
  },
  getMyOrders: async () => {
    const { data } = await apiClient.get<ApiResponse<Order[]>>(
      "/orders/my-orders"
    );
    return data.data;
  },
  createPos: async (payload: PosOrderCreateInput) => {
    const { data } = await apiClient.post<ApiResponse<Order>>(
      "/orders/pos",
      payload
    );
    return data.data;
  },
  createDelivery: async (payload: DeliveryOrderCreateInput) => {
    const { data } = await apiClient.post<ApiResponse<Order>>(
      "/orders/delivery",
      payload
    );
    return data.data;
  },
  getStats: async (days = 30) => {
    const { data } = await apiClient.get<ApiResponse<OrderStats>>(
      "/orders/stats",
      { params: { days } }
    );
    return data.data;
  },
  updateStatus: async (id: string, status: OrderStatus) => {
    const { data } = await apiClient.patch<ApiResponse<Order>>(
      `/orders/${id}/status`,
      { status }
    );
    return data.data;
  },
  applyDiscount: async (id: string, payload: OrderDiscountInput) => {
    const { data } = await apiClient.patch<ApiResponse<Order>>(
      `/orders/${id}/discount`,
      payload
    );
    return data.data;
  },
  pay: async (id: string) => {
    const { data } = await apiClient.patch<ApiResponse<Order>>(
      `/orders/${id}/pay`
    );
    return data.data;
  },
  refund: async (id: string) => {
    const { data } = await apiClient.patch<ApiResponse<Order>>(
      `/orders/${id}/refund`
    );
    return data.data;
  },
  cancel: async (id: string, payload?: OrderCancelInput) => {
    const { data } = await apiClient.patch<ApiResponse<Order>>(
      `/orders/${id}/cancel`,
      payload ?? {}
    );
    return data.data;
  },
};
