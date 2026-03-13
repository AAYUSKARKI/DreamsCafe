import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────

export const OrderStatusEnum = z.enum([
	"PENDING",
	"CONFIRMED",
	"PREPARING",
	"ON_THE_WAY",
	"COMPLETED",
	"CANCELLED",
]);

export const PaymentMethodEnum = z.enum(["CASH", "KHALTI", "ESEWA", "FONEPAY"]);

export const PaymentStatusEnum = z.enum(["UNPAID", "PAID", "REFUNDED"]);

export type OrderStatus = z.infer<typeof OrderStatusEnum>;
export type PaymentMethod = z.infer<typeof PaymentMethodEnum>;
export type PaymentStatus = z.infer<typeof PaymentStatusEnum>;

// ─────────────────────────────────────────────
// ORDER ITEM SCHEMAS
// ─────────────────────────────────────────────

/** Shape sent by the client when placing an order */
export const OrderItemRequestSchema = z
	.object({
		menuItemId: z
			.uuid("Invalid menu item ID")
			.openapi({ example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890" }),
		quantity: z
			.number()
			.int()
			.min(1, "Quantity must be at least 1")
			.max(50, "Quantity cannot exceed 50 per item")
			.openapi({ example: 2 }),
		notes: z
			.string()
			.max(200, "Notes must be under 200 characters")
			.optional()
			.openapi({ example: "Extra spicy please" }),
	})
	.openapi("OrderItemRequest");

/** Internal shape used when writing to DB */
export const OrderItemInputSchema = z.object({
	menuItemId: z.string().uuid(),
	quantity: z.number().int().min(1),
	price: z.any(), // Prisma.Decimal
	notes: z.string().nullable(),
});

/** Shape returned from DB */
export const orderItemSchema = z
	.object({
		id: z.string().uuid(),
		orderId: z.string().uuid(),
		menuItemId: z.string().uuid(),
		quantity: z.number().int(),
		price: z.any().openapi({ type: "string", example: "149.99" }),
		notes: z.string().nullable(),
	})
	.openapi("OrderItem");

export type OrderItemRequest = z.infer<typeof OrderItemRequestSchema>;
export type OrderItemInput = z.infer<typeof OrderItemInputSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;

// ─────────────────────────────────────────────
// CREATE ORDER SCHEMA (Client → API)
// ─────────────────────────────────────────────

export const CreateOrderSchema = z
	.object({
		phone: z
			.string()
			.min(7, "Phone number too short")
			.max(15, "Phone number too long")
			.regex(/^\+?[0-9\s\-()]+$/, "Invalid phone number format")
			.openapi({ example: "+977-9812345678" }),

		address: z
			.string()
			.min(5, "Address is too short")
			.max(300, "Address must be under 300 characters")
			.openapi({ example: "Thamel, Kathmandu, Nepal" }),

		orderNote: z
			.string()
			.max(500, "Order note must be under 500 characters")
			.optional()
			.openapi({ example: "Please call before delivery" }),

		paymentMethod: PaymentMethodEnum.default("CASH").openapi({
			example: "KHALTI",
		}),

		items: z
			.array(OrderItemRequestSchema)
			.min(1, "Order must contain at least one item")
			.max(20, "Cannot order more than 20 distinct items at once")
			.refine(
				(items) => {
					const ids = items.map((i) => i.menuItemId);
					return new Set(ids).size === ids.length;
				},
				{
					message:
						"Duplicate menu items are not allowed. Adjust quantity instead.",
				},
			),
	})
	.openapi("CreateOrder");

export type CreateOrder = z.infer<typeof CreateOrderSchema>;

// ─────────────────────────────────────────────
// INTERNAL METADATA (Service → Repository)
// ─────────────────────────────────────────────

export const OrderMetadataInputSchema = z.object({
	phone: z.string(),
	address: z.string(),
	orderNote: z.string().nullable(),
	paymentMethod: PaymentMethodEnum,
	subTotal: z.any(), // Prisma.Decimal
	discount: z.any(), // Prisma.Decimal
	grandTotal: z.any(), // Prisma.Decimal
});

export type OrderMetadataInput = z.infer<typeof OrderMetadataInputSchema>;

// ─────────────────────────────────────────────
// ORDER RESPONSE SCHEMA (API → Client)
// ─────────────────────────────────────────────

export const orderSchema = z
	.object({
		id: z
			.string()
			.uuid()
			.openapi({ example: "f47ac10b-58cc-4372-a567-0e02b2c3d479" }),
		shortId: z.number().int().openapi({ example: 1042 }),
		status: OrderStatusEnum.openapi({ example: "PENDING" }),

		subTotal: z.any().openapi({ type: "string", example: "599.00" }),
		discount: z.any().openapi({ type: "string", example: "0.00" }),
		grandTotal: z.any().openapi({ type: "string", example: "599.00" }),

		paymentMethod: PaymentMethodEnum.openapi({ example: "KHALTI" }),
		paymentStatus: PaymentStatusEnum.openapi({ example: "UNPAID" }),

		userId: z.string().uuid(),
		phone: z.string(),
		address: z.string(),
		orderNote: z.string().nullable(),

		processedById: z.string().uuid().nullable(),

		items: z.array(orderItemSchema),

		createdAt: z.date().openapi({ type: "string", format: "date-time" }),
		updatedAt: z.date().openapi({ type: "string", format: "date-time" }),
	})
	.openapi("Order");

export type Order = z.infer<typeof orderSchema>;

// ─────────────────────────────────────────────
// ORDER LIST RESPONSE (with pagination)
// ─────────────────────────────────────────────

export const PaginatedOrdersSchema = z
	.object({
		data: z.array(orderSchema),
		meta: z.object({
			total: z.number(),
			page: z.number(),
			limit: z.number(),
			totalPages: z.number(),
		}),
	})
	.openapi("PaginatedOrders");

export type PaginatedOrders = z.infer<typeof PaginatedOrdersSchema>;

// ─────────────────────────────────────────────
// UPDATE ORDER STATUS (Admin/Staff)
// ─────────────────────────────────────────────

export const UpdateOrderStatusSchema = z
	.object({
		status: OrderStatusEnum.optional(),
		paymentStatus: PaymentStatusEnum.optional(),
		processedById: z.string().uuid().optional(),
	})
	.refine((d) => d.status !== undefined || d.paymentStatus !== undefined, {
		message: "At least one field (status or paymentStatus) must be provided",
	})
	.openapi("UpdateOrderStatus");

export type UpdateOrderStatus = z.infer<typeof UpdateOrderStatusSchema>;

// ─────────────────────────────────────────────
// CANCEL ORDER
// ─────────────────────────────────────────────

export const CancelOrderSchema = z
	.object({
		reason: z
			.string()
			.min(3, "Reason is required")
			.max(300, "Reason too long")
			.openapi({ example: "Customer requested cancellation" }),
	})
	.openapi("CancelOrder");

export type CancelOrder = z.infer<typeof CancelOrderSchema>;

// ─────────────────────────────────────────────
// APPLY DISCOUNT (Admin Only)
// ─────────────────────────────────────────────

export const ApplyDiscountSchema = z
	.object({
		discount: z
			.number()
			.min(0, "Discount cannot be negative")
			.openapi({ example: 50 }),
		reason: z
			.string()
			.max(300, "Reason too long")
			.optional()
			.openapi({ example: "Loyalty discount" }),
	})
	.openapi("ApplyDiscount");

export type ApplyDiscount = z.infer<typeof ApplyDiscountSchema>;

// ─────────────────────────────────────────────
// QUERY FILTERS (for listing orders — admin use)
// ─────────────────────────────────────────────

export const OrderQuerySchema = z
	.object({
		page: z
			.string()
			.optional()
			.default("1")
			.transform(Number)
			.pipe(z.number().int().min(1))
			.openapi({ example: "1" }),

		limit: z
			.string()
			.optional()
			.default("20")
			.transform(Number)
			.pipe(z.number().int().min(1).max(100))
			.openapi({ example: "20" }),

		status: OrderStatusEnum.optional().openapi({ example: "PENDING" }),
		paymentStatus: PaymentStatusEnum.optional().openapi({ example: "UNPAID" }),
		paymentMethod: PaymentMethodEnum.optional().openapi({ example: "CASH" }),

		userId: z.string().uuid().optional(),

		search: z.string().max(100).optional().openapi({ example: "1042" }), // shortId or phone

		from: z
			.iso
			.datetime({ message: "Invalid date format for 'from'" })
			.optional()
			.openapi({ example: "2024-01-01T00:00:00Z" }),

		to: z
			.iso
			.datetime({ message: "Invalid date format for 'to'" })
			.optional()
			.openapi({ example: "2024-12-31T23:59:59Z" }),

		sortBy: z
			.enum(["createdAt", "grandTotal", "shortId", "status"])
			.optional()
			.default("createdAt")
			.openapi({ example: "createdAt" }),

		sortOrder: z
			.enum(["asc", "desc"])
			.optional()
			.default("desc")
			.openapi({ example: "desc" }),
	})
	.openapi("OrderQuery");

export type OrderQuery = z.infer<typeof OrderQuerySchema>;

// ─────────────────────────────────────────────
// ADMIN DASHBOARD STATS
// ─────────────────────────────────────────────

export const OrderStatsSchema = z
	.object({
		// Revenue
		totalRevenue: z.string().openapi({ example: "125000.00" }),
		revenueToday: z.string().openapi({ example: "3500.00" }),
		revenueThisWeek: z.string().openapi({ example: "24000.00" }),
		revenueThisMonth: z.string().openapi({ example: "98000.00" }),

		// Order Counts
		totalOrders: z.number().int().openapi({ example: 1240 }),
		ordersToday: z.number().int().openapi({ example: 34 }),
		ordersThisWeek: z.number().int().openapi({ example: 210 }),
		ordersThisMonth: z.number().int().openapi({ example: 870 }),

		// Status Breakdown
		byStatus: z.object({
			PENDING: z.number().int(),
			CONFIRMED: z.number().int(),
			PREPARING: z.number().int(),
			ON_THE_WAY: z.number().int(),
			COMPLETED: z.number().int(),
			CANCELLED: z.number().int(),
		}),

		// Payment Breakdown
		byPaymentStatus: z.object({
			UNPAID: z.number().int(),
			PAID: z.number().int(),
			REFUNDED: z.number().int(),
		}),

		// Payment Method Breakdown
		byPaymentMethod: z.object({
			CASH: z.number().int(),
			KHALTI: z.number().int(),
			ESEWA: z.number().int(),
			FONEPAY: z.number().int(),
		}),

		// Averages
		averageOrderValue: z.string().openapi({ example: "450.50" }),
		cancellationRate: z.number().openapi({ example: 3.2 }), // Percentage

		// Revenue trend: daily breakdown for past N days
		revenueTrend: z.array(
			z.object({
				date: z.string().openapi({ example: "2024-03-15" }),
				revenue: z.string().openapi({ example: "3200.00" }),
				orders: z.number().int().openapi({ example: 14 }),
			}),
		),

		// Top selling items
		topItems: z.array(
			z.object({
				menuItemId: z.string().uuid(),
				name: z.string(),
				totalQuantity: z.number().int(),
				totalRevenue: z.string(),
			}),
		),
	})
	.openapi("OrderStats");

export type OrderStats = z.infer<typeof OrderStatsSchema>;

// ─────────────────────────────────────────────
// REFUND SCHEMA
// ─────────────────────────────────────────────

export const RefundOrderSchema = z
	.object({
		reason: z
			.string()
			.min(5, "Refund reason is required")
			.max(300)
			.openapi({ example: "Wrong item delivered" }),
	})
	.openapi("RefundOrder");

export type RefundOrder = z.infer<typeof RefundOrderSchema>;
