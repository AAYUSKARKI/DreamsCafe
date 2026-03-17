import rawMenu from "../../utils/mock.json";
import type { MenuItem, Category } from "../../types";
import type {
  ApiUser,
  Order,
  OrderItem,
  OrderStats,
  OrderStatus,
  OrderSource,
  CategoryCreateInput,
  CategoryUpdateInput,
  CategoryReorderInput,
  ChangePasswordInput,
  DeliveryOrderCreateInput,
  MenuItemCreateInput,
  MenuItemUpdateInput,
  PaymentMethod,
  PaymentStatus,
  PosOrderCreateInput,
  TopItem,
  HealthCheck,
  UserCreateInput,
  UserUpdateInput,
  OrderDiscountInput,
  OrderCancelInput,
} from "../../types/api";

const toMoney = (value: number) => value.toFixed(2);
const toDateKey = (value: Date) => value.toISOString().slice(0, 10);

const menuItems: MenuItem[] = (rawMenu as MenuItem[]).map((item) => ({
  ...item,
  price: Number(item.price),
  isAvailable: item.isAvailable ?? true,
  isVeg: item.isVeg ?? false,
}));

const categoryMap = new Map<string, Category>();
menuItems.forEach((item) => {
  if (!categoryMap.has(item.category.id)) {
    categoryMap.set(item.category.id, {
      ...item.category,
      isActive: true,
    });
  }
});

const categories = Array.from(categoryMap.values()).sort((a, b) =>
  a.order === b.order ? a.name.localeCompare(b.name) : a.order - b.order
);

const staffUsers: ApiUser[] = [
  {
    id: "user-admin-001",
    name: "Aarav Sherpa",
    email: "admin@gmail.com",
    role: "ADMIN",
    isActive: true,
  },
  {
    id: "user-cashier-002",
    name: "Maya Gurung",
    email: "cashier@gmail.com",
    role: "CASHIER",
    isActive: true,
  },
];

const healthCheck: HealthCheck = {
  uptime: 8604.915509644668,
  message: "System operational",
  timestamp: 8230.453374737146,
  system: {
    memoryStatus: "normal",
    cpuStatus: "high",
    memoryUsage: {
      heapUsed: 4905.512582429196,
      heapTotal: 6063.659239613006,
      rss: 4692.254430131588,
    },
    cpuUsage: {
      user: 6364.819898850283,
      system: 9184.103027059014,
    },
  },
  checks: {
    database: {
      status: "down",
      responseTime: "1200ms",
      error: "Connection timeout",
    },
  },
};

const createUser = (payload: UserCreateInput) => {
  const newUser: ApiUser = {
    id: `user-${Date.now()}`,
    name: payload.name,
    email: payload.email,
    role: payload.role,
    isActive: payload.isActive ?? true,
  };
  staffUsers.unshift(newUser);
  return newUser;
};

const getUserById = (id: string) =>
  staffUsers.find((user) => user.id === id) ?? null;

const getCurrentUser = () => staffUsers[0] ?? null;

const changePassword = (_payload: ChangePasswordInput) => "";

const updateUser = (id: string, payload: UserUpdateInput) => {
  const index = staffUsers.findIndex((user) => user.id === id);
  if (index === -1) return null;
  const updated: ApiUser = { ...staffUsers[index], ...payload };
  staffUsers[index] = updated;
  return updated;
};

const deleteUser = (id: string) => {
  const index = staffUsers.findIndex((user) => user.id === id);
  if (index === -1) return null;
  const [removed] = staffUsers.splice(index, 1);
  return removed;
};

const customers = [
  {
    id: "cust-101",
    name: "Nima Lama",
    phone: "+977-9801234567",
    address: "Thamel, Kathmandu",
  },
  {
    id: "cust-102",
    name: "Sita Shrestha",
    phone: "+977-9812345678",
    address: "Patan, Lalitpur",
  },
  {
    id: "cust-103",
    name: "Prakash Karki",
    phone: "+977-9841122334",
    address: "Bhaktapur Durbar Square",
  },
];

const menuItemById = new Map(menuItems.map((item) => [item.id, item]));

interface OrderSeedItem {
  menuItemId: string;
  quantity: number;
  notes?: string;
}

interface OrderSeed {
  id: string;
  shortId: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  customerIndex: number;
  daysAgo: number;
  discount?: number;
  orderNote?: string;
}

const orderSeeds: Array<OrderSeed & { items: OrderSeedItem[] }> = [
  {
    id: "order-0001",
    shortId: 1128,
    status: "PENDING",
    paymentMethod: "KHALTI",
    paymentStatus: "UNPAID",
    customerIndex: 0,
    daysAgo: 0,
    orderNote: "No onions, please.",
    items: [
      { menuItemId: menuItems[2]?.id ?? "", quantity: 2 },
      { menuItemId: menuItems[5]?.id ?? "", quantity: 1 },
    ],
  },
  {
    id: "order-0002",
    shortId: 1127,
    status: "CONFIRMED",
    paymentMethod: "ESEWA",
    paymentStatus: "PAID",
    customerIndex: 1,
    daysAgo: 0,
    items: [
      { menuItemId: menuItems[7]?.id ?? "", quantity: 1 },
      { menuItemId: menuItems[3]?.id ?? "", quantity: 2 },
    ],
  },
  {
    id: "order-0003",
    shortId: 1126,
    status: "PREPARING",
    paymentMethod: "CASH",
    paymentStatus: "UNPAID",
    customerIndex: 2,
    daysAgo: 1,
    items: [{ menuItemId: menuItems[9]?.id ?? "", quantity: 3 }],
  },
  {
    id: "order-0004",
    shortId: 1125,
    status: "ON_THE_WAY",
    paymentMethod: "FONEPAY",
    paymentStatus: "PAID",
    customerIndex: 0,
    daysAgo: 1,
    items: [
      { menuItemId: menuItems[12]?.id ?? "", quantity: 1 },
      { menuItemId: menuItems[4]?.id ?? "", quantity: 1 },
    ],
  },
  {
    id: "order-0005",
    shortId: 1124,
    status: "COMPLETED",
    paymentMethod: "CASH",
    paymentStatus: "PAID",
    customerIndex: 1,
    daysAgo: 2,
    discount: 50,
    items: [
      { menuItemId: menuItems[15]?.id ?? "", quantity: 2 },
      { menuItemId: menuItems[16]?.id ?? "", quantity: 1 },
    ],
  },
  {
    id: "order-0006",
    shortId: 1123,
    status: "CANCELLED",
    paymentMethod: "KHALTI",
    paymentStatus: "REFUNDED",
    customerIndex: 2,
    daysAgo: 2,
    items: [{ menuItemId: menuItems[18]?.id ?? "", quantity: 1 }],
  },
  {
    id: "order-0007",
    shortId: 1122,
    status: "COMPLETED",
    paymentMethod: "ESEWA",
    paymentStatus: "PAID",
    customerIndex: 0,
    daysAgo: 3,
    items: [
      { menuItemId: menuItems[20]?.id ?? "", quantity: 1 },
      { menuItemId: menuItems[21]?.id ?? "", quantity: 2 },
    ],
  },
  {
    id: "order-0008",
    shortId: 1121,
    status: "COMPLETED",
    paymentMethod: "CASH",
    paymentStatus: "PAID",
    customerIndex: 1,
    daysAgo: 4,
    items: [
      { menuItemId: menuItems[6]?.id ?? "", quantity: 2 },
      { menuItemId: menuItems[10]?.id ?? "", quantity: 1 },
    ],
  },
  {
    id: "order-0009",
    shortId: 1120,
    status: "CONFIRMED",
    paymentMethod: "FONEPAY",
    paymentStatus: "PAID",
    customerIndex: 2,
    daysAgo: 5,
    items: [
      { menuItemId: menuItems[1]?.id ?? "", quantity: 1 },
      { menuItemId: menuItems[8]?.id ?? "", quantity: 1 },
    ],
  },
  {
    id: "order-0010",
    shortId: 1119,
    status: "CANCELLED",
    paymentMethod: "KHALTI",
    paymentStatus: "REFUNDED",
    customerIndex: 0,
    daysAgo: 6,
    items: [{ menuItemId: menuItems[11]?.id ?? "", quantity: 1 }],
  },
  {
    id: "order-0011",
    shortId: 1118,
    status: "COMPLETED",
    paymentMethod: "ESEWA",
    paymentStatus: "PAID",
    customerIndex: 1,
    daysAgo: 7,
    items: [
      { menuItemId: menuItems[13]?.id ?? "", quantity: 2 },
      { menuItemId: menuItems[14]?.id ?? "", quantity: 1 },
    ],
  },
  {
    id: "order-0012",
    shortId: 1117,
    status: "COMPLETED",
    paymentMethod: "CASH",
    paymentStatus: "PAID",
    customerIndex: 2,
    daysAgo: 8,
    items: [
      { menuItemId: menuItems[17]?.id ?? "", quantity: 1 },
      { menuItemId: menuItems[19]?.id ?? "", quantity: 2 },
    ],
  },
];

const buildOrder = (seed: OrderSeed & { items: OrderSeedItem[] }): Order => {
  const now = new Date();
  const createdAt = new Date(now);
  createdAt.setDate(now.getDate() - seed.daysAgo);
  createdAt.setHours(9 + ((seed.shortId % 6) + 1), seed.shortId % 60);
  const updatedAt = new Date(createdAt);
  updatedAt.setMinutes(createdAt.getMinutes() + 25);
  const source: OrderSource = seed.shortId % 2 === 0 ? "DELIVERY" : "POS";

  const orderItems: OrderItem[] = seed.items.map((item, index) => {
    const menuItem = menuItemById.get(item.menuItemId);
    const price = Number(menuItem?.price ?? 0);
    return {
      id: `${seed.id}-item-${index + 1}`,
      orderId: seed.id,
      menuItemId: item.menuItemId,
      name: menuItem?.name ?? "Menu Item",
      quantity: item.quantity,
      notes: item.notes,
      price: toMoney(price),
    };
  });

  const subTotalValue = orderItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );
  const discountValue = seed.discount ?? 0;
  const grandTotalValue = Math.max(0, subTotalValue - discountValue);
  const customer = customers[seed.customerIndex];

  return {
    id: seed.id,
    shortId: seed.shortId,
    status: seed.status,
    source,
    paymentMethod: seed.paymentMethod,
    paymentStatus: seed.paymentStatus,
    userId: customer.id,
    phone: customer.phone,
    address: customer.address,
    orderNote: seed.orderNote,
    processedById: staffUsers[1]?.id ?? null,
    items: orderItems,
    createdAt: createdAt.toISOString(),
    updatedAt: updatedAt.toISOString(),
    subTotal: toMoney(subTotalValue),
    discount: toMoney(discountValue),
    grandTotal: toMoney(grandTotalValue),
  };
};

let orders: Order[] = orderSeeds.map(buildOrder);

const getOrderById = (id: string) =>
  orders.find((order) => order.id === id) ?? null;

const nextShortId = () =>
  orders.reduce((max, order) => Math.max(max, order.shortId), 1000) + 1;

const createOrder = (
  payload: PosOrderCreateInput | DeliveryOrderCreateInput,
  source: OrderSource
) => {
  const now = new Date();
  const orderId = `order-${Date.now()}`;
  const shortId = nextShortId();
  const customer = customers[0];

  const orderItems: OrderItem[] = payload.items.map((item, index) => {
    const menuItem = menuItemById.get(item.menuItemId);
    const price = Number(menuItem?.price ?? 0);
    return {
      id: `${orderId}-item-${index + 1}`,
      orderId,
      menuItemId: item.menuItemId,
      name: menuItem?.name ?? "Menu Item",
      quantity: item.quantity,
      notes: item.notes,
      price: toMoney(price),
    };
  });

  const subTotalValue = orderItems.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const baseOrder: Order = {
    id: orderId,
    shortId,
    status: "PENDING",
    source,
    paymentMethod: payload.paymentMethod,
    paymentStatus: "UNPAID",
    userId: customer.id,
    phone: "phone" in payload ? payload.phone : customer.phone,
    address: "address" in payload ? payload.address : customer.address,
    orderNote: "orderNote" in payload ? payload.orderNote : undefined,
    processedById: staffUsers[1]?.id ?? null,
    items: orderItems,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    subTotal: toMoney(subTotalValue),
    discount: toMoney(0),
    grandTotal: toMoney(subTotalValue),
  };

  orders = [baseOrder, ...orders];
  return baseOrder;
};

const computeStats = (data: Order[], trendDays = 14): OrderStats => {
  const statusCounts: Record<OrderStatus, number> = {
    PENDING: 0,
    CONFIRMED: 0,
    PREPARING: 0,
    ON_THE_WAY: 0,
    COMPLETED: 0,
    CANCELLED: 0,
  };

  const paymentStatusCounts: Record<PaymentStatus, number> = {
    UNPAID: 0,
    PAID: 0,
    REFUNDED: 0,
  };

  const paymentMethodCounts: Record<PaymentMethod, number> = {
    CASH: 0,
    KHALTI: 0,
    ESEWA: 0,
    FONEPAY: 0,
  };

  let totalRevenue = 0;

  data.forEach((order) => {
    statusCounts[order.status] += 1;
    paymentStatusCounts[order.paymentStatus] += 1;
    paymentMethodCounts[order.paymentMethod] += 1;
    totalRevenue += Number(order.grandTotal);
  });

  const now = new Date();
  const todayKey = toDateKey(now);
  const weekKey = toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  const monthKey = toDateKey(new Date(now.getFullYear(), now.getMonth(), 1));

  const ordersToday = data.filter((order) => order.createdAt.startsWith(todayKey));
  const ordersThisWeek = data.filter((order) => order.createdAt >= weekKey);
  const ordersThisMonth = data.filter((order) => order.createdAt >= monthKey);

  const revenueToday = ordersToday.reduce(
    (sum, order) => sum + Number(order.grandTotal),
    0
  );
  const revenueThisWeek = ordersThisWeek.reduce(
    (sum, order) => sum + Number(order.grandTotal),
    0
  );
  const revenueThisMonth = ordersThisMonth.reduce(
    (sum, order) => sum + Number(order.grandTotal),
    0
  );

  const safeTrendDays = Math.max(7, Math.min(trendDays, 365));
  const revenueTrend = Array.from({ length: safeTrendDays }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (safeTrendDays - 1 - index));
    const key = toDateKey(date);
    const dayOrders = data.filter((order) => order.createdAt.startsWith(key));
    const dayRevenue = dayOrders.reduce(
      (sum, order) => sum + Number(order.grandTotal),
      0
    );
    return {
      date: key,
      revenue: toMoney(dayRevenue),
      orders: dayOrders.length,
    };
  });

  const topItemMap = new Map<string, { quantity: number; revenue: number }>();
  data.forEach((order) => {
    order.items.forEach((item) => {
      const current = topItemMap.get(item.menuItemId) ?? {
        quantity: 0,
        revenue: 0,
      };
      const itemRevenue = Number(item.price) * item.quantity;
      topItemMap.set(item.menuItemId, {
        quantity: current.quantity + item.quantity,
        revenue: current.revenue + itemRevenue,
      });
    });
  });

  const topItems: TopItem[] = Array.from(topItemMap.entries())
    .map(([menuItemId, value]) => ({
      menuItemId,
      name: menuItemById.get(menuItemId)?.name ?? "Menu Item",
      totalQuantity: value.quantity,
      totalRevenue: toMoney(value.revenue),
    }))
    .sort((a, b) => b.totalQuantity - a.totalQuantity)
    .slice(0, 6);

  const cancellationRate = data.length
    ? Number(((statusCounts.CANCELLED / data.length) * 100).toFixed(1))
    : 0;

  return {
    totalRevenue: toMoney(totalRevenue),
    revenueToday: toMoney(revenueToday),
    revenueThisWeek: toMoney(revenueThisWeek),
    revenueThisMonth: toMoney(revenueThisMonth),
    totalOrders: data.length,
    ordersToday: ordersToday.length,
    ordersThisWeek: ordersThisWeek.length,
    ordersThisMonth: ordersThisMonth.length,
    byStatus: statusCounts,
    byPaymentStatus: paymentStatusCounts,
    byPaymentMethod: paymentMethodCounts,
    averageOrderValue: toMoney(data.length ? totalRevenue / data.length : 0),
    cancellationRate,
    revenueTrend,
    topItems,
  };
};

const getStats = (days = 14) => computeStats(orders, days);

const updateOrderStatus = (id: string, status: OrderStatus) => {
  orders = orders.map((order) =>
    order.id === id ? { ...order, status } : order
  );
  return orders.find((order) => order.id === id);
};

const updateOrderPayment = (id: string, paymentStatus: PaymentStatus) => {
  orders = orders.map((order) =>
    order.id === id ? { ...order, paymentStatus } : order
  );
  return orders.find((order) => order.id === id);
};

const updateOrderDiscount = (id: string, payload: OrderDiscountInput) => {
  const target = orders.find((order) => order.id === id);
  if (!target) return null;
  const subTotal = Number(target.subTotal);
  const discountValue = Math.max(payload.discount, 0);
  const updated = {
    ...target,
    discount: toMoney(discountValue),
    grandTotal: toMoney(Math.max(subTotal - discountValue, 0)),
  };
  orders = orders.map((order) => (order.id === id ? updated : order));
  return updated;
};

const cancelOrder = (_id: string, _payload?: OrderCancelInput) =>
  updateOrderStatus(_id, "CANCELLED");

const updateMenuAvailability = (id: string, isAvailable: boolean) => {
  const index = menuItems.findIndex((item) => item.id === id);
  if (index === -1) return null;
  menuItems[index] = { ...menuItems[index], isAvailable };
  return menuItems[index];
};

const createCategory = (payload: CategoryCreateInput) => {
  const now = new Date().toISOString();
  const newCategory: Category = {
    id: `cat-${Date.now()}`,
    name: payload.name,
    order: payload.order ?? categories.length + 1,
    createdAt: now,
    updatedAt: now,
    isActive: payload.isActive ?? true,
  };
  categories.push(newCategory);
  return newCategory;
};

const getCategoryById = (id: string) =>
  categories.find((category) => category.id === id) ?? null;

const updateCategory = (id: string, payload: CategoryUpdateInput) => {
  const index = categories.findIndex((category) => category.id === id);
  if (index === -1) return null;
  const now = new Date().toISOString();
  const updated: Category = {
    ...categories[index],
    ...payload,
    updatedAt: now,
  };
  categories[index] = updated;
  menuItems.forEach((item) => {
    if (item.categoryId === id) {
      item.category = updated;
    }
  });
  return updated;
};

const toggleCategoryStatus = (id: string, isActive: boolean) =>
  updateCategory(id, { isActive });

const reorderCategories = (payload: CategoryReorderInput[]) => {
  const orderMap = new Map(payload.map((entry) => [entry.id, entry.order]));
  categories.forEach((category) => {
    const nextOrder = orderMap.get(category.id);
    if (nextOrder !== undefined) {
      category.order = nextOrder;
    }
  });
  categories.sort((a, b) =>
    a.order === b.order ? a.name.localeCompare(b.name) : a.order - b.order
  );
  return categories;
};

const deleteCategory = (id: string) => {
  const index = categories.findIndex((category) => category.id === id);
  if (index === -1) return null;
  const [removed] = categories.splice(index, 1);
  let fallback = categories[0];
  if (!fallback) {
    const now = new Date().toISOString();
    fallback = {
      id: "cat-general",
      name: "General",
      order: 1,
      createdAt: now,
      updatedAt: now,
      isActive: true,
    };
    categories.push(fallback);
  }
  menuItems.forEach((item) => {
    if (item.categoryId === removed.id) {
      item.categoryId = fallback.id;
      item.category = fallback;
    }
  });
  return removed;
};

const createMenuItem = (payload: MenuItemCreateInput) => {
  const now = new Date().toISOString();
  const category =
    categories.find((entry) => entry.id === payload.categoryId) ?? {
      id: payload.categoryId,
      name: "Uncategorized",
      order: categories.length + 1,
      createdAt: now,
      updatedAt: now,
      isActive: true,
    };
  const fallbackImage = menuItems[0]?.image ?? "";
  const newItem: MenuItem = {
    id: `menu-${Date.now()}`,
    name: payload.name,
    description: payload.description,
    price: Number(payload.price),
    image: payload.image?.trim() ? payload.image.trim() : fallbackImage,
    isVeg: payload.isVeg ?? false,
    isAvailable: payload.isAvailable ?? true,
    categoryId: payload.categoryId,
    category,
    createdAt: now,
    updatedAt: now,
  };

  menuItems.unshift(newItem);
  menuItemById.set(newItem.id, newItem);
  return newItem;
};

const getMenuItemById = (id: string) =>
  menuItems.find((item) => item.id === id) ?? null;

const updateMenuItem = (id: string, payload: MenuItemUpdateInput) => {
  const index = menuItems.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const current = menuItems[index];
  const nextCategoryId = payload.categoryId ?? current.categoryId;
  const category =
    categories.find((entry) => entry.id === nextCategoryId) ?? current.category;
  const now = new Date().toISOString();
  const updated: MenuItem = {
    ...current,
    ...payload,
    categoryId: nextCategoryId,
    category,
    price: payload.price ?? current.price,
    image: payload.image ?? current.image,
    updatedAt: now,
  };
  menuItems[index] = updated;
  menuItemById.set(updated.id, updated);
  return updated;
};

const deleteMenuItem = (id: string) => {
  const index = menuItems.findIndex((item) => item.id === id);
  if (index === -1) return null;
  const [removed] = menuItems.splice(index, 1);
  menuItemById.delete(id);
  return removed;
};

export {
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
};
