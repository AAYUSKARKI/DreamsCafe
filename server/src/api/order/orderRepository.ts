import { prisma } from "@/common/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type {
	Order,
	OrderItemInput,
	OrderMetadataInput,
	OrderQuery,
	OrderStats,
	PaginatedOrders,
	UpdateOrderStatus,
} from "./orderModel";

export class OrderRepository {
	// ─────────────────────────────────────────────
	// WRITE
	// ─────────────────────────────────────────────

	async createOrder(
		userId: string | null,
		orderData: OrderMetadataInput,
		items: OrderItemInput[],
	): Promise<Order> {
		return prisma.order.create({
			data: {
				...orderData,
				userId,
				items: {
					create: items.map((item) => ({
						menuItemId: item.menuItemId,
						quantity: item.quantity,
						price: item.price,
						notes: item.notes,
					})),
				},
			},
			include: {
				items: true,
			},
		});
	}

	async updateStatus(id: string, data: UpdateOrderStatus): Promise<Order> {
		return prisma.order.update({
			where: { id },
			data,
			include: { items: true },
		});
	}

	async applyDiscount(
		id: string,
		discount: Prisma.Decimal,
		grandTotal: Prisma.Decimal,
	): Promise<Order> {
		return prisma.order.update({
			where: { id },
			data: { discount, grandTotal },
			include: { items: true },
		});
	}

	// ─────────────────────────────────────────────
	// READ — SINGLE
	// ─────────────────────────────────────────────

	async findById(id: string) {
		return prisma.order.findUnique({
			where: { id },
			include: {
				items: {
					include: {
						menuItem: {
							select: {
								id: true,
								name: true,
								image: true,
								isVeg: true,
								category: { select: { name: true } },
							},
						},
					},
				},
				user: { select: { id: true, name: true, email: true } },
				processedBy: { select: { id: true, name: true, email: true } },
			},
		});
	}

	async findByShortId(shortId: number) {
		return prisma.order.findUnique({
			where: { shortId },
			include: {
				items: { include: { menuItem: true } },
				user: { select: { id: true, name: true, email: true } },
			},
		});
	}

	// ─────────────────────────────────────────────
	// READ — LISTS
	// ─────────────────────────────────────────────

	/** User's own order history — lightweight, no deep joins */
	async getUserOrderHistory(userId: string): Promise<Order[]> {
		return prisma.order.findMany({
			where: { userId },
			orderBy: { createdAt: "desc" },
			include: {
				items: {
					include: {
						menuItem: { select: { name: true, image: true } },
					},
				},
			},
		});
	}

	/** Admin — paginated, filterable, sortable order list */
	async findAll(query: OrderQuery): Promise<PaginatedOrders> {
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
							...(from && { gte: new Date(from) }),
							...(to && { lte: new Date(to) }),
						},
					}
				: {}),
			...(search && {
				OR: [
					{ phone: { contains: search } },
					// shortId numeric search
					...(Number.isInteger(Number(search))
						? [{ shortId: { equals: Number(search) } }]
						: []),
				],
			}),
		};

		const [data, total] = await prisma.$transaction([
			prisma.order.findMany({
				where,
				skip,
				take: limit,
				orderBy: { [sortBy]: sortOrder },
				include: {
					items: {
						include: {
							menuItem: { select: { name: true, image: true } },
						},
					},
					user: { select: { id: true, name: true, email: true } },
					processedBy: { select: { id: true, name: true } },
				},
			}),
			prisma.order.count({ where }),
		]);

		return {
			data: data as Order[],
			meta: {
				total,
				page,
				limit,
				totalPages: Math.ceil(total / limit),
			},
		};
	}

	// ─────────────────────────────────────────────
	// STATS — Admin Dashboard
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

		// Run all aggregate queries in parallel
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
			// Revenue totals (COMPLETED + PAID only)
			prisma.order.aggregate({
				_sum: { grandTotal: true },
				where: { paymentStatus: "PAID" },
			}),
			prisma.order.aggregate({
				_sum: { grandTotal: true },
				where: {
					paymentStatus: "PAID",
					createdAt: { gte: startOfToday },
				},
			}),
			prisma.order.aggregate({
				_sum: { grandTotal: true },
				where: {
					paymentStatus: "PAID",
					createdAt: { gte: startOfWeek },
				},
			}),
			prisma.order.aggregate({
				_sum: { grandTotal: true },
				where: {
					paymentStatus: "PAID",
					createdAt: { gte: startOfMonth },
				},
			}),

			// Order counts
			prisma.order.count(),
			prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
			prisma.order.count({ where: { createdAt: { gte: startOfWeek } } }),
			prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),

			// Group by status
			prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),

			// Group by paymentStatus
			prisma.order.groupBy({
				by: ["paymentStatus"],
				_count: { _all: true },
			}),

			// Group by paymentMethod
			prisma.order.groupBy({
				by: ["paymentMethod"],
				_count: { _all: true },
			}),

			// Average order value
			prisma.order.aggregate({
				_avg: { grandTotal: true },
				where: { paymentStatus: "PAID" },
			}),

			// Cancellation count
			prisma.order.count({ where: { status: "CANCELLED" } }),

			// Raw SQL for daily revenue trend (SQLite-compatible alternative below)
			prisma.$queryRaw<{ date: string; revenue: string; orders: bigint }[]>`
				SELECT
					DATE("createdAt") AS date,
					COALESCE(SUM("grandTotal"), 0)::text AS revenue,
					COUNT(*) AS orders
				FROM "Order"
				WHERE "createdAt" >= ${trendStart}
					AND "paymentStatus" = 'PAID'
				GROUP BY DATE("createdAt")
				ORDER BY date ASC
			`,

			// Top 10 selling items
			prisma.orderItem.groupBy({
				by: ["menuItemId"],
				_sum: { quantity: true, price: true },
				orderBy: { _sum: { quantity: "desc" } },
				take: 10,
			}),
		]);

		// Build lookup maps for status/payment groupings
		const statusMap = Object.fromEntries(
			statusGroups.map((g) => [g.status, g._count._all]),
		) as Record<string, number>;

		const paymentStatusMap = Object.fromEntries(
			paymentStatusGroups.map((g) => [g.paymentStatus, g._count._all]),
		) as Record<string, number>;

		const paymentMethodMap = Object.fromEntries(
			paymentMethodGroups.map((g) => [g.paymentMethod, g._count._all]),
		) as Record<string, number>;

		// Fetch menu item names for top items
		const topItemIds = topItems.map((i) => i.menuItemId);
		const menuItems = await prisma.menuItem.findMany({
			where: { id: { in: topItemIds } },
			select: { id: true, name: true },
		});
		const menuItemNameMap = new Map(menuItems.map((m) => [m.id, m.name]));

		const cancellationRate =
			totalOrders > 0
				? Number(((cancelledCount / totalOrders) * 100).toFixed(2))
				: 0;

		return {
			// Revenue
			totalRevenue: (totalRevenueResult._sum.grandTotal ?? 0).toString(),
			revenueToday: (revenueTodayResult._sum.grandTotal ?? 0).toString(),
			revenueThisWeek: (revenueWeekResult._sum.grandTotal ?? 0).toString(),
			revenueThisMonth: (revenueMonthResult._sum.grandTotal ?? 0).toString(),

			// Counts
			totalOrders,
			ordersToday,
			ordersThisWeek: ordersWeek,
			ordersThisMonth: ordersMonth,

			// Breakdowns
			byStatus: {
				PENDING: statusMap["PENDING"] ?? 0,
				CONFIRMED: statusMap["CONFIRMED"] ?? 0,
				PREPARING: statusMap["PREPARING"] ?? 0,
				ON_THE_WAY: statusMap["ON_THE_WAY"] ?? 0,
				COMPLETED: statusMap["COMPLETED"] ?? 0,
				CANCELLED: statusMap["CANCELLED"] ?? 0,
			},
			byPaymentStatus: {
				UNPAID: paymentStatusMap["UNPAID"] ?? 0,
				PAID: paymentStatusMap["PAID"] ?? 0,
				REFUNDED: paymentStatusMap["REFUNDED"] ?? 0,
			},
			byPaymentMethod: {
				CASH: paymentMethodMap["CASH"] ?? 0,
				KHALTI: paymentMethodMap["KHALTI"] ?? 0,
				ESEWA: paymentMethodMap["ESEWA"] ?? 0,
				FONEPAY: paymentMethodMap["FONEPAY"] ?? 0,
			},

			// Averages
			averageOrderValue: (avgOrderValue._avg.grandTotal ?? 0).toString(),
			cancellationRate,

			// Trend
			revenueTrend: rawTrend.map((row) => ({
				date: row.date,
				revenue: row.revenue,
				orders: Number(row.orders),
			})),

			// Top items
			topItems: topItems.map((item) => ({
				menuItemId: item.menuItemId,
				name: menuItemNameMap.get(item.menuItemId) ?? "Unknown",
				totalQuantity: item._sum.quantity ?? 0,
				totalRevenue: (item._sum.price ?? 0).toString(),
			})),
		};
	}
}
