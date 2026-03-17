import type {
  ApiUser,
  AuthTokens,
  CategoryCreateInput,
  CategoryReorderInput,
  CategoryUpdateInput,
  ChangePasswordInput,
  DeliveryOrderCreateInput,
  ForgotPasswordInput,
  MenuItemCreateInput,
  MenuItemCreatePayload,
  MenuItemFilters,
  MenuItemUpdateInput,
  MenuItemUpdatePayload,
  Order,
  OrderCancelInput,
  OrderDiscountInput,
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
import {
  categories,
  menuItems,
  staffUsers,
  orders,
  getStats,
  updateOrderStatus,
  updateMenuAvailability,
  updateOrderPayment,
  updateOrderDiscount,
  cancelOrder,
  createOrder,
  getOrderById,
  createCategory,
  getCategoryById,
  updateCategory,
  toggleCategoryStatus,
  reorderCategories,
  deleteCategory,
  createMenuItem,
  getMenuItemById,
  updateMenuItem,
  deleteMenuItem,
  createUser,
  getUserById,
  getCurrentUser,
  changePassword,
  updateUser,
  deleteUser,
  healthCheck,
} from "./mockData";

const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

const paginate = <T,>(items: T[], page = 1, limit = 10): Paginated<T> => {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    data: items.slice(start, start + limit),
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  };
};

const createTokens = (user: ApiUser): AuthTokens => ({
  accessToken: `mock-access-${user.id}`,
  refreshToken: `mock-refresh-${user.id}`,
});

const findUserByEmail = (email: string) =>
  staffUsers.find((user) => user.email.toLowerCase() === email.toLowerCase());

const mockAuth = {
  login: async (email: string, password: string) => {
    await delay();
    const user = findUserByEmail(email);
    const isValid =
      (email === "admin@gmail.com" && password === "admin123") ||
      (email === "cashier@gmail.com" && password === "cashier123");

    if (!user || !isValid) {
      throw new Error("Invalid credentials");
    }

    return {
      user,
      tokens: createTokens(user),
    };
  },
  register: async (payload: RegisterInput) => {
    await delay();
    return createUser({
      name: payload.name,
      email: payload.email,
      role: payload.role,
      isActive: payload.isActive,
    });
  },
  refresh: async (_refreshToken: string) => {
    await delay();
    const user = getCurrentUser();
    return user ? createTokens(user) : createTokens(staffUsers[0]);
  },
  logout: async (_refreshToken: string) => {
    await delay();
    return "";
  },
  forgotPassword: async (_payload: ForgotPasswordInput) => {
    await delay();
    return "";
  },
  resetPassword: async (_token: string, _payload: ResetPasswordInput) => {
    await delay();
    return "";
  },
};

const mockCategories = {
  list: async () => {
    await delay();
    return categories.filter((category) => category.isActive !== false);
  },
  listAll: async () => {
    await delay();
    return categories;
  },
  getById: async (id: string) => {
    await delay();
    return getCategoryById(id);
  },
  create: async (payload: CategoryCreateInput) => {
    await delay();
    return createCategory(payload);
  },
  update: async (id: string, payload: CategoryUpdateInput) => {
    await delay();
    return updateCategory(id, payload);
  },
  toggleStatus: async (id: string, isActive: boolean) => {
    await delay();
    return toggleCategoryStatus(id, isActive);
  },
  reorder: async (payload: CategoryReorderInput[]) => {
    await delay();
    return reorderCategories(payload);
  },
  remove: async (id: string) => {
    await delay();
    return deleteCategory(id);
  },
};

const mockMenuItems = {
  list: async (filters?: MenuItemFilters) => {
    await delay();
    let results = [...menuItems];

    if (filters?.categoryId) {
      results = results.filter(
        (item) => item.categoryId === filters.categoryId
      );
    }
    if (filters?.isVeg !== undefined) {
      results = results.filter((item) => item.isVeg === filters.isVeg);
    }
    if (filters?.isAvailable !== undefined) {
      results = results.filter(
        (item) => item.isAvailable === filters.isAvailable
      );
    }
    if (filters?.search) {
      const term = filters.search.toLowerCase();
      results = results.filter(
        (item) =>
          item.name.toLowerCase().includes(term) ||
          item.description.toLowerCase().includes(term)
      );
    }
    if (filters?.sortBy) {
      const order = filters.sortOrder === "desc" ? -1 : 1;
      results.sort((a, b) => {
        if (filters.sortBy === "price") {
          return (Number(a.price) - Number(b.price)) * order;
        }
        if (filters.sortBy === "name") {
          return a.name.localeCompare(b.name) * order;
        }
        const aDate = a.createdAt ? Date.parse(a.createdAt) : 0;
        const bDate = b.createdAt ? Date.parse(b.createdAt) : 0;
        return (aDate - bDate) * order;
      });
    }

    return results;
  },
  listByCategory: async (categoryId: string) => {
    await delay();
    return menuItems.filter(
      (item) => item.categoryId === categoryId && item.isAvailable
    );
  },
  getById: async (id: string) => {
    await delay();
    return getMenuItemById(id);
  },
  create: async (payload: MenuItemCreatePayload) => {
    await delay();
    return createMenuItem(normalizeMenuItemPayload(payload));
  },
  update: async (id: string, payload: MenuItemUpdatePayload) => {
    await delay();
    return updateMenuItem(id, normalizeMenuItemUpdate(payload));
  },
  remove: async (id: string) => {
    await delay();
    return deleteMenuItem(id);
  },
  toggleAvailability: async (id: string, isAvailable: boolean) => {
    await delay();
    return updateMenuAvailability(id, isAvailable);
  },
};

const normalizeMenuItemPayload = (
  payload: MenuItemCreatePayload
): MenuItemCreateInput => {
  if (!(payload instanceof FormData)) {
    return payload;
  }

  const getString = (key: string) => {
    const value = payload.get(key);
    return typeof value === "string" ? value : "";
  };

  const toBoolean = (value: string, fallback: boolean) => {
    if (!value) return fallback;
    return value === "true" || value === "1";
  };

  const imageEntry = payload.get("image");
  const imageUrl =
    imageEntry instanceof File && imageEntry.size > 0
      ? URL.createObjectURL(imageEntry)
      : undefined;

  const priceValue = Number(getString("price"));

  return {
    name: getString("name"),
    description: getString("description"),
    price: Number.isNaN(priceValue) ? 0 : priceValue,
    categoryId: getString("categoryId"),
    image: imageUrl,
    isVeg: toBoolean(getString("isVeg"), false),
    isAvailable: toBoolean(getString("isAvailable"), true),
  };
};

const normalizeMenuItemUpdate = (
  payload: MenuItemUpdatePayload
): MenuItemUpdateInput => {
  if (!(payload instanceof FormData)) {
    return payload;
  }

  const update: MenuItemUpdateInput = {};
  const getString = (key: string) => {
    const value = payload.get(key);
    return typeof value === "string" ? value : "";
  };
  const has = (key: string) => payload.has(key);

  if (has("name")) {
    const name = getString("name");
    if (name) update.name = name;
  }
  if (has("description")) {
    update.description = getString("description");
  }
  if (has("price")) {
    const priceValue = Number(getString("price"));
    if (!Number.isNaN(priceValue)) update.price = priceValue;
  }
  if (has("categoryId")) {
    const categoryId = getString("categoryId");
    if (categoryId) update.categoryId = categoryId;
  }
  if (has("isVeg")) {
    update.isVeg = getString("isVeg") === "true";
  }
  if (has("isAvailable")) {
    update.isAvailable = getString("isAvailable") === "true";
  }

  const imageEntry = payload.get("image");
  if (imageEntry instanceof File && imageEntry.size > 0) {
    update.image = URL.createObjectURL(imageEntry);
  }

  return update;
};

type OrderFilters = {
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
  page?: number;
  limit?: number;
};

const filterOrders = (data: Order[], filters?: OrderFilters) => {
  if (!filters) return data;
  const fromTime = filters.from ? Date.parse(filters.from) : null;
  const toTime = filters.to ? Date.parse(filters.to) : null;
  return data.filter((order) => {
    const createdAt = Date.parse(order.createdAt);
    if (filters.status && order.status !== filters.status) return false;
    if (filters.source && order.source !== filters.source) return false;
    if (filters.paymentStatus && order.paymentStatus !== filters.paymentStatus)
      return false;
    if (filters.paymentMethod && order.paymentMethod !== filters.paymentMethod)
      return false;
    if (filters.userId && order.userId !== filters.userId) return false;
    if (fromTime !== null && !Number.isNaN(fromTime) && createdAt < fromTime)
      return false;
    if (toTime !== null && !Number.isNaN(toTime) && createdAt > toTime)
      return false;
    if (filters.search) {
      const search = filters.search.toLowerCase();
      const matches =
        order.shortId.toString().includes(search) ||
        order.address.toLowerCase().includes(search) ||
        order.phone.toLowerCase().includes(search);
      if (!matches) return false;
    }
    return true;
  });
};

const mockOrders = {
  list: async (filters?: OrderFilters) => {
    await delay();
    const filtered = filterOrders(orders, filters);
    const sortBy = filters?.sortBy ?? "createdAt";
    const order = filters?.sortOrder === "asc" ? 1 : -1;
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === "grandTotal") {
        return (Number(a.grandTotal) - Number(b.grandTotal)) * order;
      }
      if (sortBy === "status") {
        return a.status.localeCompare(b.status) * order;
      }
      if (sortBy === "paymentStatus") {
        return a.paymentStatus.localeCompare(b.paymentStatus) * order;
      }
      return (
        (Date.parse(a.createdAt) - Date.parse(b.createdAt)) * order
      );
    });
    return paginate(sorted, filters?.page, filters?.limit);
  },
  getById: async (id: string) => {
    await delay();
    return getOrderById(id);
  },
  getMyOrders: async (userId?: string) => {
    await delay();
    return orders
      .filter((order) => !userId || order.userId === userId)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  },
  createPos: async (payload: PosOrderCreateInput) => {
    await delay();
    return createOrder(payload, "POS");
  },
  createDelivery: async (payload: DeliveryOrderCreateInput) => {
    await delay();
    return createOrder(payload, "DELIVERY");
  },
  getStats: async (days = 30) => {
    await delay();
    return getStats(days);
  },
  updateStatus: async (id: string, status: OrderStatus) => {
    await delay();
    return updateOrderStatus(id, status);
  },
  applyDiscount: async (id: string, payload: OrderDiscountInput) => {
    await delay();
    return updateOrderDiscount(id, payload);
  },
  pay: async (id: string) => {
    await delay();
    return updateOrderPayment(id, "PAID");
  },
  refund: async (id: string) => {
    await delay();
    return updateOrderPayment(id, "REFUNDED");
  },
  cancel: async (id: string, payload?: OrderCancelInput) => {
    await delay();
    return cancelOrder(id, payload);
  },
};

const mockUsers = {
  list: async () => {
    await delay();
    return [...staffUsers];
  },
  register: async (payload: RegisterInput) => {
    await delay();
    return createUser({
      name: payload.name,
      email: payload.email,
      role: payload.role,
      isActive: payload.isActive,
    });
  },
  getById: async (id: string) => {
    await delay();
    return getUserById(id);
  },
  me: async () => {
    await delay();
    return getCurrentUser();
  },
  changePassword: async (payload: ChangePasswordInput) => {
    await delay();
    return changePassword(payload);
  },
  create: async (payload: UserCreateInput) => {
    await delay();
    return createUser(payload);
  },
  update: async (id: string, payload: UserUpdateInput) => {
    await delay();
    return updateUser(id, payload);
  },
  remove: async (id: string) => {
    await delay();
    return deleteUser(id);
  },
};

const mockHealth = {
  get: async (): Promise<HealthCheck> => {
    await delay();
    return healthCheck;
  },
};

export const mockApi = {
  auth: mockAuth,
  categories: mockCategories,
  menuItems: mockMenuItems,
  orders: mockOrders,
  users: mockUsers,
  health: mockHealth,
};
