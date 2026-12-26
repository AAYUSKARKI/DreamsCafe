import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import {
  OrderSource,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from "@/generated/prisma/enums";

extendZodWithOpenApi(z);

// ─────────────────────────────────────────────
// ENUMS
// ─────────────────────────────────────────────

export const OrderStatusEnum = z.enum(OrderStatus);
export const PaymentMethodEnum = z.enum(PaymentMethod);
export const PaymentStatusEnum = z.enum(PaymentStatus);
export const OrderSourceEnum = z.enum(OrderSource);

// ─────────────────────────────────────────────
// SHARED SCHEMAS
// ─────────────────────────────────────────────

const uuidSchema = z.uuid();

const decimalInputSchema = z.union([
  z.string().regex(/^\d+(\.\d{1,2})?$/),
  z.number().finite(),
]);

const decimalResponseSchema = z.string().openapi({
  type: "string",
  example: "149.99",
});

// ─────────────────────────────────────────────
// ORDER ITEM SCHEMAS
// ─────────────────────────────────────────────

/** Shape sent by the client when placing an order */
export const OrderItemRequestSchema = z
  .object({
    menuItemId: uuidSchema.openapi({
      example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    }),

    variantId: uuidSchema
      .optional()
      .nullable()
      .openapi({
        example: "b1b2c3d4-e5f6-7890-abcd-ef1234567890",
      }),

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
      .nullable()
      .openapi({ example: "Extra spicy please" }),
  })
  .openapi("OrderItemRequest");

// Prevent duplicate menu item + variant combinations.
const BaseOrderItems = z
  .array(OrderItemRequestSchema)
  .min(1, "Order must contain at least one item")
  .refine(
    (items) =>
      new Set(
        items.map(
          (item) => `${item.menuItemId}:${item.variantId ?? "base"}`,
        ),
      ).size === items.length,
    {
      message: "Duplicate menu item and variant combinations are not allowed.",
    },
  );

/** Internal shape used when writing order items to the database */
export const OrderItemInputSchema = z.object({
  menuItemId: uuidSchema,
  variantId: uuidSchema.nullable(),

  // Historical snapshots from trusted database records
  itemName: z.string().min(1),
  variantName: z.string().nullable(),

  quantity: z.number().int().min(1),
  price: decimalInputSchema,
  notes: z.string().nullable(),
});

/** Shape returned from the database through the API */
export const orderItemSchema = z
  .object({
    id: uuidSchema,
    orderId: uuidSchema,
    menuItemId: uuidSchema,
    variantId: uuidSchema.nullable(),

    // Historical snapshots
    itemName: z.string(),
    variantName: z.string().nullable(),

    quantity: z.number().int(),
    price: decimalResponseSchema,
    notes: z.string().nullable(),

    createdAt: z.date().openapi({
      type: "string",
      format: "date-time",
    }),
  })
  .openapi("OrderItem");

export type OrderItemRequest = z.infer<typeof OrderItemRequestSchema>;
export type OrderItemInput = z.infer<typeof OrderItemInputSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;

// ─────────────────────────────────────────────
// CREATE ORDER SCHEMAS
// ─────────────────────────────────────────────

/** Home delivery order */
export const CreateDeliveryOrderSchema = z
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
      .nullable()
      .openapi({ example: "Please call before delivery" }),

    paymentMethod: PaymentMethodEnum.default("CASH").openapi({
      example: "QR",
    }),

    items: BaseOrderItems,
  })
  .openapi("CreateDeliveryOrder");

/** Point-of-sale order */
export const CreatePosOrderSchema = z
  .object({
    paymentMethod: PaymentMethodEnum.default("CASH"),

    discount: z
      .number()
      .finite()
      .min(0, "Discount cannot be negative")
      .default(0)
      .openapi({ example: 50 }),

    items: BaseOrderItems,
  })
  .openapi("CreatePosOrder");

export type CreateDeliveryOrder = z.infer<
  typeof CreateDeliveryOrderSchema
>;

export type CreatePosOrder = z.infer<typeof CreatePosOrderSchema>;

// ─────────────────────────────────────────────
// INTERNAL ORDER METADATA
// ─────────────────────────────────────────────

/** Service → Repository */
export const OrderMetadataInputSchema = z.object({
  source: OrderSourceEnum,

  phone: z.string().nullable(),
  address: z.string().nullable(),
  orderNote: z.string().nullable(),

  paymentMethod: PaymentMethodEnum,
  status: OrderStatusEnum,
  paymentStatus: PaymentStatusEnum,

  subTotal: decimalInputSchema,
  discount: decimalInputSchema,
  grandTotal: decimalInputSchema,

  processedById: uuidSchema.nullable(),
});

export type OrderMetadataInput = z.infer<
  typeof OrderMetadataInputSchema
>;

// ─────────────────────────────────────────────
// ORDER RESPONSE SCHEMA
// ─────────────────────────────────────────────

export const orderSchema = z
  .object({
    id: uuidSchema.openapi({
      example: "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    }),

    shortId: z.number().int().openapi({ example: 1042 }),

    status: OrderStatusEnum.openapi({ example: "PENDING" }),
    source: OrderSourceEnum.openapi({ example: "DELIVERY" }),

    subTotal: decimalResponseSchema,
    discount: decimalResponseSchema,
    grandTotal: decimalResponseSchema,

    paymentMethod: PaymentMethodEnum.openapi({ example: "CASH" }),
    paymentStatus: PaymentStatusEnum.openapi({ example: "UNPAID" }),

    userId: uuidSchema.nullable(),

    phone: z.string().nullable(),
    address: z.string().nullable(),
    orderNote: z.string().nullable(),

    processedById: uuidSchema.nullable(),

    items: z.array(orderItemSchema),

    createdAt: z.date().openapi({
      type: "string",
      format: "date-time",
    }),

    updatedAt: z.date().openapi({
      type: "string",
      format: "date-time",
    }),
  })
  .openapi("Order");

export type Order = z.infer<typeof orderSchema>;

// ─────────────────────────────────────────────
// PAGINATED ORDER RESPONSE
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

export type PaginatedOrders = z.infer<
  typeof PaginatedOrdersSchema
>;

// ─────────────────────────────────────────────
// UPDATE ORDER STATUS
// ─────────────────────────────────────────────

export const UpdateOrderStatusSchema = z
  .object({
    status: OrderStatusEnum.optional(),
    paymentStatus: PaymentStatusEnum.optional(),
    processedById: uuidSchema.optional(),
  })
  .refine(
    (data) =>
      data.status !== undefined ||
      data.paymentStatus !== undefined ||
      data.processedById !== undefined,
    {
      message: "At least one field must be provided",
    },
  )
  .openapi("UpdateOrderStatus");

export type UpdateOrderStatus = z.infer<
  typeof UpdateOrderStatusSchema
>;

// ─────────────────────────────────────────────
// CANCEL ORDER
// ─────────────────────────────────────────────

export const CancelOrderSchema = z
  .object({
    reason: z
      .string()
      .min(3, "Reason is required")
      .max(300, "Reason too long")
      .openapi({
        example: "Customer requested cancellation",
      }),
  })
  .openapi("CancelOrder");

export type CancelOrder = z.infer<typeof CancelOrderSchema>;

// ─────────────────────────────────────────────
// APPLY DISCOUNT
// ─────────────────────────────────────────────

export const ApplyDiscountSchema = z
  .object({
    discount: z
      .number()
      .finite()
      .min(0, "Discount cannot be negative")
      .openapi({ example: 50 }),

    reason: z
      .string()
      .max(300, "Reason too long")
      .optional()
      .openapi({ example: "Loyalty discount" }),
  })
  .openapi("ApplyDiscount");

export type ApplyDiscount = z.infer<
  typeof ApplyDiscountSchema
>;

// ─────────────────────────────────────────────
// ORDER QUERY FILTERS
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

    status: OrderStatusEnum.optional(),
    paymentStatus: PaymentStatusEnum.optional(),
    paymentMethod: PaymentMethodEnum.optional(),

    source: OrderSourceEnum.optional(),

    userId: uuidSchema.optional(),

    search: z
      .string()
      .max(100)
      .optional()
      .openapi({ example: "1042" }),

    from: z.iso
      .datetime({ message: "Invalid date format for 'from'" })
      .optional()
      .openapi({ example: "2024-01-01T00:00:00Z" }),

    to: z.iso
      .datetime({ message: "Invalid date format for 'to'" })
      .optional()
      .openapi({ example: "2024-12-31T23:59:59Z" }),

    sortBy: z
      .enum(["createdAt", "grandTotal", "shortId", "status"])
      .optional()
      .default("createdAt"),

    sortOrder: z
      .enum(["asc", "desc"])
      .optional()
      .default("desc"),
  })
  .openapi("OrderQuery");

export type OrderQuery = z.infer<typeof OrderQuerySchema>;

// ─────────────────────────────────────────────
// ADMIN DASHBOARD STATS
// ─────────────────────────────────────────────

export const OrderStatsSchema = z
  .object({
    // Revenue
    totalRevenue: z.string(),
    revenueToday: z.string(),
    revenueThisWeek: z.string(),
    revenueThisMonth: z.string(),

    // Order counts
    totalOrders: z.number().int(),
    ordersToday: z.number().int(),
    ordersThisWeek: z.number().int(),
    ordersThisMonth: z.number().int(),

    // Status breakdown
    byStatus: z.object({
      PENDING: z.number().int(),
      CONFIRMED: z.number().int(),
      PREPARING: z.number().int(),
      ON_THE_WAY: z.number().int(),
      COMPLETED: z.number().int(),
      CANCELLED: z.number().int(),
    }),

    // Payment status breakdown
    byPaymentStatus: z.object({
      UNPAID: z.number().int(),
      PAID: z.number().int(),
      REFUNDED: z.number().int(),
    }),

    // Payment method breakdown — matches Prisma enum
    byPaymentMethod: z.object({
      CASH: z.number().int(),
      QR: z.number().int(),
    }),

    // Averages
    averageOrderValue: z.string(),
    cancellationRate: z.number(),

    // Daily revenue trend
    revenueTrend: z.array(
      z.object({
        date: z.string(),
        revenue: z.string(),
        orders: z.number().int(),
      }),
    ),

    //trend change percent
    trendChangePercent:z.number().nullable(),

    // Top selling items
    topItems: z.array(
      z.object({
        menuItemId: uuidSchema,
        name: z.string(),
        totalQuantity: z.number().int(),
        totalRevenue: z.string(),
      }),
    ),
  })
  .openapi("OrderStats");

export type OrderStats = z.infer<typeof OrderStatsSchema>;

// ─────────────────────────────────────────────
// REFUND ORDER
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

export type RefundOrder = z.infer<
  typeof RefundOrderSchema
>;