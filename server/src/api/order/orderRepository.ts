
import { prisma } from "@/common/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type {
  OrderItemInput,
  OrderMetadataInput,
  OrderQuery,
  OrderStats,
  UpdateOrderStatus,
} from "./orderModel";

// ─────────────────────────────────────────────
// PRISMA PAYLOAD TYPES
// ─────────────────────────────────────────────

const orderWithItems = {
  items: true,
} satisfies Prisma.OrderInclude;

type OrderWithItems = Prisma.OrderGetPayload<{
  include: typeof orderWithItems;
}>;

const orderDetailsInclude = {
  items: {
    include: {
      menuItem: {
        select: {
          id: true,
          name: true,
          image: true,
          isVeg: true,
          category: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  },
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  processedBy: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
} satisfies Prisma.OrderInclude;

type OrderDetailsRecord = Prisma.OrderGetPayload<{
  include: typeof orderDetailsInclude;
}>;

const orderHistoryInclude = {
  items: {
    include: {
      menuItem: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  },
} satisfies Prisma.OrderInclude;

type OrderHistoryRecord = Prisma.OrderGetPayload<{
  include: typeof orderHistoryInclude;
}>;

const adminOrderInclude = {
  items: {
    include: {
      menuItem: {
        select: {
          name: true,
          image: true,
        },
      },
    },
  },
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  processedBy: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.OrderInclude;

type AdminOrderRecord = Prisma.OrderGetPayload<{
  include: typeof adminOrderInclude;
}>;

type PaginatedOrderRecords = {
  data: AdminOrderRecord[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
};

// ─────────────────────────────────────────────
// REPOSITORY
// ─────────────────────────────────────────────

export class OrderRepository {
  // ─────────────────────────────────────────────
  // WRITE
  // ─────────────────────────────────────────────

  async createOrder(
    userId: string | null,
    orderData: OrderMetadataInput,
    items: OrderItemInput[],
  ): Promise<OrderWithItems> {
    return prisma.order.create({
      data: {
        ...orderData,
        userId,
        items: {
          create: items.map((item) => ({
            itemName: item.itemName,
            variantName: item.variantName,
            quantity: item.quantity,
            price: item.price,
            notes: item.notes,

            menuItem: {
              connect: {
                id: item.menuItemId,
              },
            },

            ...(item.variantId
              ? {
                  variant: {
                    connect: {
                      id: item.variantId,
                    },
                  },
                }
              : {}),
          })),
        },
      },
      include: orderWithItems,
    });
  }

  async updateStatus(
    id: string,
    data: UpdateOrderStatus,
  ): Promise<OrderWithItems> {
    return prisma.order.update({
      where: { id },
      data,
      include: orderWithItems,
    });
  }

  async applyDiscount(
    id: string,
    discount: Prisma.Decimal,
    grandTotal: Prisma.Decimal,
  ): Promise<OrderWithItems> {
    return prisma.order.update({
      where: { id },
      data: {
        discount,
        grandTotal,
      },
      include: orderWithItems,
    });
  }

  // ─────────────────────────────────────────────
  // READ — SINGLE
  // ─────────────────────────────────────────────

  async findById(id: string): Promise<OrderDetailsRecord | null> {
    return prisma.order.findUnique({
      where: { id },
      include: orderDetailsInclude,
    });
  }

  async findByShortId(
    shortId: number,
  ): Promise<Prisma.OrderGetPayload<{
    include: {
      items: {
        include: {
          menuItem: true;
        };
      };
      user: {
        select: {
          id: true;
          name: true;
          email: true;
        };
      };
    };
  }> | null> {
    return prisma.order.findUnique({
      where: { shortId },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  // ─────────────────────────────────────────────
  // READ — LISTS
  // ─────────────────────────────────────────────

  /** User's own order history */
  async getUserOrderHistory(
    userId: string,
  ): Promise<OrderHistoryRecord[]> {
    return prisma.order.findMany({
      where: { userId },
      orderBy: {
        createdAt: "desc",
      },
      include: orderHistoryInclude,
    });
  }

  /** Admin — paginated, filterable, sortable order list */
  async findAll(
    query: OrderQuery,
  ): Promise<PaginatedOrderRecords> {
    const {
      page,
      limit,
      status,
      paymentStatus,
      paymentMethod,
      userId,
      search,
      from,
      to,
      sortBy,
      sortOrder,
      source,
    } = query;

    const skip = (page - 1) * limit;

    const where: Prisma.OrderWhereInput = {
      ...(status && { status }),
      ...(paymentStatus && { paymentStatus }),
      ...(paymentMethod && { paymentMethod }),
      ...(source && { source }),
      ...(userId && { userId }),

      ...(from || to
        ? {
            createdAt: {
              ...(from && {
                gte: new Date(from),
              }),
              ...(to && {
                lte: new Date(to),
              }),
            },
          }
        : {}),

      ...(search && {
        OR: [
          {
            phone: {
              contains: search,
              mode: "insensitive",
            },
          },

          ...(Number.isInteger(Number(search)) &&
          search.trim() !== ""
            ? [
                {
                  shortId: {
                    equals: Number(search),
                  },
                },
              ]
            : []),
        ],
      }),
    };

    const [data, total] = await Promise.all([
      prisma.order.findMany({
        where,
        skip,
        take: limit,

        orderBy: {
          [sortBy]: sortOrder,
        },

        include: adminOrderInclude,
      }),

      prisma.order.count({
        where,
      }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ─────────────────────────────────────────────
  // STATS — ADMIN DASHBOARD
  // ─────────────────────────────────────────────

  async getStats(trendDays = 30): Promise<OrderStats> {
    const now = new Date();

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);
    startOfWeek.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(now);
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const trendStart = new Date(now);
    trendStart.setDate(now.getDate() - trendDays);
    trendStart.setHours(0, 0, 0, 0);

    // ─────────────────────────────────────────
    // AGGREGATE QUERIES
    // ─────────────────────────────────────────

    const [
      totalRevenueResult,
      revenueTodayResult,
      revenueWeekResult,
      revenueMonthResult,
      totalOrders,
      ordersToday,
      ordersWeek,
      ordersMonth,
      statusGroups,
      paymentStatusGroups,
      paymentMethodGroups,
      avgOrderValue,
      cancelledCount,
      rawTrend,
      topItems,
    ] = await Promise.all([
      // Total revenue from paid orders
      prisma.order.aggregate({
        _sum: {
          grandTotal: true,
        },
        where: {
          paymentStatus: "PAID",
        },
      }),

      // Revenue today
      prisma.order.aggregate({
        _sum: {
          grandTotal: true,
        },
        where: {
          paymentStatus: "PAID",
          createdAt: {
            gte: startOfToday,
          },
        },
      }),

      // Revenue this week
      prisma.order.aggregate({
        _sum: {
          grandTotal: true,
        },
        where: {
          paymentStatus: "PAID",
          createdAt: {
            gte: startOfWeek,
          },
        },
      }),

      // Revenue this month
      prisma.order.aggregate({
        _sum: {
          grandTotal: true,
        },
        where: {
          paymentStatus: "PAID",
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),

      // Order counts
      prisma.order.count(),

      prisma.order.count({
        where: {
          createdAt: {
            gte: startOfToday,
          },
        },
      }),

      prisma.order.count({
        where: {
          createdAt: {
            gte: startOfWeek,
          },
        },
      }),

      prisma.order.count({
        where: {
          createdAt: {
            gte: startOfMonth,
          },
        },
      }),

      // Status breakdown
      prisma.order.groupBy({
        by: ["status"],
        _count: {
          _all: true,
        },
      }),

      // Payment status breakdown
      prisma.order.groupBy({
        by: ["paymentStatus"],
        _count: {
          _all: true,
        },
      }),

      // Payment method breakdown
      prisma.order.groupBy({
        by: ["paymentMethod"],
        _count: {
          _all: true,
        },
      }),

      // Average order value
      prisma.order.aggregate({
        _avg: {
          grandTotal: true,
        },
        where: {
          paymentStatus: "PAID",
        },
      }),

      // Cancelled orders
      prisma.order.count({
        where: {
          status: "CANCELLED",
        },
      }),

      // Daily revenue trend — PostgreSQL
      prisma.$queryRaw<
        {
          date: string;
          revenue: string;
          orders: bigint;
        }[]
      >`
        SELECT
          TO_CHAR(DATE("createdAt"), 'YYYY-MM-DD') AS date,
          COALESCE(SUM("grandTotal"), 0)::text AS revenue,
          COUNT(*) AS orders
        FROM "Order"
        WHERE "createdAt" >= ${trendStart}
          AND "paymentStatus" = 'PAID'
        GROUP BY DATE("createdAt")
        ORDER BY DATE("createdAt") ASC
      `,

      // Top 10 selling items by quantity
      prisma.orderItem.groupBy({
        by: ["menuItemId"],
        _sum: {
          quantity: true,
        },
        orderBy: {
          _sum: {
            quantity: "desc",
          },
        },
        take: 10,
      }),
    ]);

    // ─────────────────────────────────────────
    // BUILD LOOKUP MAPS
    // ─────────────────────────────────────────

    const statusMap = Object.fromEntries(
      statusGroups.map((group) => [
        group.status,
        group._count._all,
      ]),
    ) as Record<string, number>;

    const paymentStatusMap = Object.fromEntries(
      paymentStatusGroups.map((group) => [
        group.paymentStatus,
        group._count._all,
      ]),
    ) as Record<string, number>;

    const paymentMethodMap = Object.fromEntries(
      paymentMethodGroups.map((group) => [
        group.paymentMethod,
        group._count._all,
      ]),
    ) as Record<string, number>;

    // ─────────────────────────────────────────
    // TOP ITEM DETAILS
    // ─────────────────────────────────────────

    const topItemIds = topItems.map(
      (item) => item.menuItemId,
    );

    const menuItems = await prisma.menuItem.findMany({
      where: {
        id: {
          in: topItemIds,
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

    const menuItemNameMap = new Map(
      menuItems.map((item) => [
        item.id,
        item.name,
      ]),
    );

    // ─────────────────────────────────────────
    // CANCELLATION RATE
    // ─────────────────────────────────────────

    const cancellationRate =
      totalOrders > 0
        ? Number(
            ((cancelledCount / totalOrders) * 100).toFixed(2),
          )
        : 0;

    // ─────────────────────────────────────────
    // RETURN STATS
    // ─────────────────────────────────────────

    return {
      // Revenue
      totalRevenue:
        totalRevenueResult._sum.grandTotal?.toString() ?? "0.00",

      revenueToday:
        revenueTodayResult._sum.grandTotal?.toString() ?? "0.00",

      revenueThisWeek:
        revenueWeekResult._sum.grandTotal?.toString() ?? "0.00",

      revenueThisMonth:
        revenueMonthResult._sum.grandTotal?.toString() ?? "0.00",

      // Counts
      totalOrders,
      ordersToday,
      ordersThisWeek: ordersWeek,
      ordersThisMonth: ordersMonth,

      // Status breakdown
      byStatus: {
        PENDING: statusMap["PENDING"] ?? 0,
        CONFIRMED: statusMap["CONFIRMED"] ?? 0,
        PREPARING: statusMap["PREPARING"] ?? 0,
        ON_THE_WAY: statusMap["ON_THE_WAY"] ?? 0,
        COMPLETED: statusMap["COMPLETED"] ?? 0,
        CANCELLED: statusMap["CANCELLED"] ?? 0,
      },

      // Payment status breakdown
      byPaymentStatus: {
        UNPAID: paymentStatusMap["UNPAID"] ?? 0,
        PAID: paymentStatusMap["PAID"] ?? 0,
        REFUNDED: paymentStatusMap["REFUNDED"] ?? 0,
      },

      // Payment method breakdown — matches Prisma enum
      byPaymentMethod: {
        CASH: paymentMethodMap["CASH"] ?? 0,
        QR: paymentMethodMap["QR"] ?? 0,
      },

      // Averages
      averageOrderValue:
        avgOrderValue._avg.grandTotal?.toString() ?? "0.00",

      cancellationRate,

      // Revenue trend
      revenueTrend: rawTrend.map((row) => ({
        date: row.date,
        revenue: row.revenue,
        orders: Number(row.orders),
      })),

      // Top selling items
      topItems: topItems.map((item) => ({
        menuItemId: item.menuItemId,
        name:
          menuItemNameMap.get(item.menuItemId) ?? "Unknown",
        totalQuantity: item._sum.quantity ?? 0,

        // Revenue is calculated separately below if needed.
        totalRevenue: "0.00",
      })),
    };
  }
}
