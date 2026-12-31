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

          // shortId is a 32-bit Int: a phone number would overflow it
          ...(/^\d+$/.test(search.trim()) && Number(search) <= 2_147_483_647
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

        // id is a tie-breaker so pages don't repeat or skip rows
        orderBy: [{ [sortBy]: sortOrder }, { id: "asc" }],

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

  /** IDs of the most ordered available dishes */
  async findTopItemIds(limit = 6, days = 90): Promise<string[]> {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const ranked = await prisma.orderItem.groupBy({
      by: ["menuItemId"],
      where: {
        order: { status: "COMPLETED", createdAt: { gte: since } },
        menuItem: { isAvailable: true, category: { isActive: true } },
      },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: limit,
    });

    return ranked.map((row) => row.menuItemId);
  }

  // ─────────────────────────────────────────────
  // STATS — ADMIN DASHBOARD
  // ─────────────────────────────────────────────

  async getStats(trendDays = 30): Promise<OrderStats> {
    // Day boundaries follow Nepal time (UTC+05:45, no DST), whatever the server's zone
    const NPT_OFFSET = (5 * 60 + 45) * 60_000;
    const local = new Date(Date.now() + NPT_OFFSET);
    const y = local.getUTCFullYear();
    const m = local.getUTCMonth();
    const d = local.getUTCDate();
    const startOfDay = (day: number) => new Date(Date.UTC(y, m, day) - NPT_OFFSET);

    const startOfToday = startOfDay(d);
    const startOfWeek = startOfDay(d - 6); // last 7 days, including today
    const startOfMonth = startOfDay(1);
    const trendStart = startOfDay(d - (trendDays - 1));

    // What counts as revenue
    const sold = {
      paymentStatus: "PAID" as const,
      status: { not: "CANCELLED" as const },
    };

    const revenueSince = (since?: Date) =>
      prisma.order.aggregate({
        _sum: { grandTotal: true },
        where: { ...sold, ...(since && { createdAt: { gte: since } }) },
      });

    const revenueBetween = (start: Date, end: Date) =>
      prisma.order.aggregate({
        _sum: { grandTotal: true },
        where: {
          ...sold,
          createdAt: { gte: start, lt: end },
        },
      });

    const prevTrendStart = startOfDay(d - trendDays * 2 + 1);

    const ordersSince = (since?: Date) =>
      prisma.order.count({
        where: since ? { createdAt: { gte: since } } : {},
      });

    const [
      totalRevenue,
      revenueToday,
      revenueWeek,
      revenueMonth,
      prevTrendRevenue,
      totalOrders,
      ordersToday,
      ordersWeek,
      ordersMonth,
      statusGroups,
      paymentStatusGroups,
      paymentMethodGroups,
      avgOrderValue,
      rawTrend,
      topItems,
    ] = await Promise.all([
      revenueSince(),
      revenueSince(startOfToday),
      revenueSince(startOfWeek),
      revenueSince(startOfMonth),
      revenueBetween(prevTrendStart, trendStart),
      ordersSince(),
      ordersSince(startOfToday),
      ordersSince(startOfWeek),
      ordersSince(startOfMonth),

      prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
      prisma.order.groupBy({ by: ["paymentStatus"], _count: { _all: true } }),
      // Payment mix and top items cover the selected period only
      prisma.order.groupBy({
        by: ["paymentMethod"],
        _count: { _all: true },
        where: { ...sold, createdAt: { gte: trendStart } },
      }),

      prisma.order.aggregate({ _avg: { grandTotal: true }, where: sold }),

      // createdAt is stored as UTC; shift to Nepal time before taking the date
      prisma.$queryRaw<{ date: string; revenue: string; orders: bigint }[]>`
        SELECT
          TO_CHAR("createdAt" + INTERVAL '5 hours 45 minutes', 'YYYY-MM-DD') AS date,
          SUM("grandTotal")::text AS revenue,
          COUNT(*) AS orders
        FROM "Order"
        WHERE "createdAt" >= ${trendStart}
          AND "paymentStatus" = 'PAID'
          AND "status" <> 'CANCELLED'
        GROUP BY 1
      `,

      // Top 10 by quantity, all variants of an item combined.
      // Revenue is before order-level discounts.
      prisma.$queryRaw<
        { menuItemId: string; name: string; quantity: bigint; revenue: string }[]
      >`
        SELECT
          oi."menuItemId",
          mi."name",
          SUM(oi."quantity") AS quantity,
          SUM(oi."price" * oi."quantity")::text AS revenue
        FROM "OrderItem" oi
        JOIN "Order" o ON o."id" = oi."orderId"
        JOIN "MenuItem" mi ON mi."id" = oi."menuItemId"
        WHERE o."paymentStatus" = 'PAID'
          AND o."status" <> 'CANCELLED'
          AND o."createdAt" >= ${trendStart}
        GROUP BY oi."menuItemId", mi."name"
        ORDER BY quantity DESC
        LIMIT 10
      `,
    ]);

    const statusMap: Record<string, number> = Object.fromEntries(
      statusGroups.map((g) => [g.status, g._count._all]),
    );
    const paymentStatusMap: Record<string, number> = Object.fromEntries(
      paymentStatusGroups.map((g) => [g.paymentStatus, g._count._all]),
    );
    const paymentMethodMap: Record<string, number> = Object.fromEntries(
      paymentMethodGroups.map((g) => [g.paymentMethod, g._count._all]),
    );

    const cancelledCount = statusMap.CANCELLED ?? 0;

    // One point per day, including days with no sales
    const trendMap = new Map(rawTrend.map((row) => [row.date, row]));
    const revenueTrend = Array.from({ length: trendDays }, (_, i) => {
      const date = new Date(Date.UTC(y, m, d - (trendDays - 1) + i))
        .toISOString()
        .slice(0, 10);
      const row = trendMap.get(date);
      return {
        date,
        revenue: row?.revenue ?? "0.00",
        orders: Number(row?.orders ?? 0),
      };
    });

    const currentPeriodTotal = revenueTrend.reduce(
      (sum, point) => sum + Number(point.revenue),
      0,
    );
    const previousPeriodTotal = Number(prevTrendRevenue._sum.grandTotal ?? 0);

    const trendChangePercent =
      previousPeriodTotal > 0
        ? Number(
          (
            ((currentPeriodTotal - previousPeriodTotal) / previousPeriodTotal) *
            100
          ).toFixed(1),
        )
        : null;

    return {
      totalRevenue: totalRevenue._sum.grandTotal?.toString() ?? "0.00",
      revenueToday: revenueToday._sum.grandTotal?.toString() ?? "0.00",
      revenueThisWeek: revenueWeek._sum.grandTotal?.toString() ?? "0.00",
      revenueThisMonth: revenueMonth._sum.grandTotal?.toString() ?? "0.00",
      trendChangePercent,
      totalOrders,
      ordersToday,
      ordersThisWeek: ordersWeek,
      ordersThisMonth: ordersMonth,

      byStatus: {
        PENDING: statusMap.PENDING ?? 0,
        CONFIRMED: statusMap.CONFIRMED ?? 0,
        PREPARING: statusMap.PREPARING ?? 0,
        ON_THE_WAY: statusMap.ON_THE_WAY ?? 0,
        COMPLETED: statusMap.COMPLETED ?? 0,
        CANCELLED: cancelledCount,
      },
      byPaymentStatus: {
        UNPAID: paymentStatusMap.UNPAID ?? 0,
        PAID: paymentStatusMap.PAID ?? 0,
        REFUNDED: paymentStatusMap.REFUNDED ?? 0,
      },
      byPaymentMethod: {
        CASH: paymentMethodMap.CASH ?? 0,
        QR: paymentMethodMap.QR ?? 0,
      },

      averageOrderValue: avgOrderValue._avg.grandTotal?.toFixed(2) ?? "0.00",
      cancellationRate:
        totalOrders > 0
          ? Number(((cancelledCount / totalOrders) * 100).toFixed(2))
          : 0,

      revenueTrend,
      topItems: topItems.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        totalQuantity: Number(item.quantity),
        totalRevenue: item.revenue,
      })),
    };
  }
}