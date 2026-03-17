import apiClient from "./client";
import { mockApi } from "./mock";
import type { Category, MenuItem } from "../../types";
import type {
  ApiResponse,
  ApiUser,
  AuthTokens,
  CategoryReorderInput,
  CategoryCreateInput,
  CategoryUpdateInput,
  ChangePasswordInput,
  DeliveryOrderCreateInput,
  ForgotPasswordInput,
  MenuItemCreatePayload,
  MenuItemFilters,
  MenuItemUpdatePayload,
  Order,
  OrderCancelInput,
  OrderDiscountInput,
  OrderStats,
  OrderStatus,
  OrderSource,
  PaymentMethod,
  PaymentStatus,
  PosOrderCreateInput,
  Paginated,
  RegisterInput,
  ResetPasswordInput,
  UserCreateInput,
  UserUpdateInput,
  HealthCheck,
} from "../../types/api";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: ApiUser;
};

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

const realApi = {
  auth: {
    login: async (email: string, password: string) => {
      const { data } = await apiClient.post<ApiResponse<LoginResponse>>(
        "/users/login",
        { email, password }
      );
      return {
        user: data.data.user,
        tokens: {
          accessToken: data.data.accessToken,
          refreshToken: data.data.refreshToken,
        } as AuthTokens,
      };
    },
    register: async (payload: RegisterInput) => {
      const { data } = await apiClient.post<ApiResponse<ApiUser>>(
        "/users/register",
        payload
      );
      return data.data;
    },
    refresh: async (refreshToken: string) => {
      const { data } = await apiClient.post<ApiResponse<AuthTokens>>(
        "/users/refresh",
        { refreshToken }
      );
      return data.data;
    },
    logout: async (refreshToken: string) => {
      const { data } = await apiClient.post<ApiResponse<string>>(
        "/users/logout",
        { refreshToken }
      );
      return data.data;
    },
    forgotPassword: async (payload: ForgotPasswordInput) => {
      const { data } = await apiClient.post<ApiResponse<string>>(
        "/users/forgot-password",
        payload
      );
      return data.data;
    },
    resetPassword: async (token: string, payload: ResetPasswordInput) => {
      const { data } = await apiClient.patch<ApiResponse<string>>(
        `/users/reset-password/${token}`,
        payload
      );
      return data.data;
    },
  },
  categories: {
    list: async () => {
      const { data } = await apiClient.get<ApiResponse<Category[]>>(
        "/categories"
      );
      return data.data;
    },
    listAll: async () => {
      const { data } = await apiClient.get<ApiResponse<Category[]>>(
        "/categories/all"
      );
      return data.data;
    },
    getById: async (id: string) => {
      const { data } = await apiClient.get<ApiResponse<Category>>(
        `/categories/${id}`
      );
      return data.data;
    },
    create: async (payload: CategoryCreateInput) => {
      const { data } = await apiClient.post<ApiResponse<Category>>(
        "/categories",
        payload
      );
      return data.data;
    },
    update: async (id: string, payload: CategoryUpdateInput) => {
      const { data } = await apiClient.patch<ApiResponse<Category>>(
        `/categories/${id}`,
        payload
      );
      return data.data;
    },
    toggleStatus: async (id: string, isActive: boolean) => {
      const { data } = await apiClient.patch<ApiResponse<Category>>(
        `/categories/${id}/status`,
        { isActive }
      );
      return data.data;
    },
    reorder: async (payload: CategoryReorderInput[]) => {
      const { data } = await apiClient.patch<ApiResponse<Category[]>>(
        "/categories/reorder",
        payload
      );
      return data.data;
    },
    remove: async (id: string) => {
      const { data } = await apiClient.delete<ApiResponse<Category>>(
        `/categories/${id}`
      );
      return data.data;
    },
  },
  menuItems: {
    list: async (filters?: MenuItemFilters) => {
      const { data } = await apiClient.get<ApiResponse<MenuItem[]>>(
        "/menu-items",
        { params: filters }
      );
      return data.data;
    },
    listByCategory: async (categoryId: string) => {
      const { data } = await apiClient.get<ApiResponse<MenuItem[]>>(
        `/menu-items/category/${categoryId}`
      );
      return data.data;
    },
    getById: async (id: string) => {
      const { data } = await apiClient.get<ApiResponse<MenuItem>>(
        `/menu-items/${id}`
      );
      return data.data;
    },
    create: async (payload: MenuItemCreatePayload) => {
      const { data } = await apiClient.post<ApiResponse<MenuItem>>(
        "/menu-items",
        payload
      );
      return data.data;
    },
    update: async (id: string, payload: MenuItemUpdatePayload) => {
      const { data } = await apiClient.patch<ApiResponse<MenuItem>>(
        `/menu-items/${id}`,
        payload
      );
      return data.data;
    },
    remove: async (id: string) => {
      const { data } = await apiClient.delete<ApiResponse<MenuItem>>(
        `/menu-items/${id}`
      );
      return data.data;
    },
    toggleAvailability: async (id: string, isAvailable: boolean) => {
      const { data } = await apiClient.patch<ApiResponse<MenuItem>>(
        `/menu-items/${id}/availability`,
        { isAvailable }
      );
      return data.data;
    },
  },
  orders: {
    list: async (filters?: OrderFilters) => {
      const { data } = await apiClient.get<
        ApiResponse<Paginated<Order>>
      >("/orders", { params: filters });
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
  },
  users: {
    list: async () => {
      const { data } = await apiClient.get<ApiResponse<ApiUser[]>>("/users");
      return data.data;
    },
    register: async (payload: RegisterInput) => {
      const { data } = await apiClient.post<ApiResponse<ApiUser>>(
        "/users/register",
        payload
      );
      return data.data;
    },
    getById: async (id: string) => {
      const { data } = await apiClient.get<ApiResponse<ApiUser>>(
        `/users/${id}`
      );
      return data.data;
    },
    me: async () => {
      const { data } = await apiClient.get<ApiResponse<ApiUser>>("/users/me");
      return data.data;
    },
    changePassword: async (payload: ChangePasswordInput) => {
      const { data } = await apiClient.patch<ApiResponse<string>>(
        "/users/me/change-password",
        payload
      );
      return data.data;
    },
    create: async (payload: UserCreateInput) => {
      const { data } = await apiClient.post<ApiResponse<ApiUser>>(
        "/users",
        payload
      );
      return data.data;
    },
    update: async (id: string, payload: UserUpdateInput) => {
      const { data } = await apiClient.put<ApiResponse<ApiUser>>(
        `/users/${id}`,
        payload
      );
      return data.data;
    },
    remove: async (id: string) => {
      const { data } = await apiClient.delete<ApiResponse<ApiUser>>(
        `/users/${id}`
      );
      return data.data;
    },
  },
  health: {
    get: async () => {
      const { data } = await apiClient.get<ApiResponse<HealthCheck>>(
        "/health-check"
      );
      return data.data;
    },
  },
};

export const api = USE_MOCK ? mockApi : realApi;
