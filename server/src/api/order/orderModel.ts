import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import {
	OrderStatus,
	PaymentMethod,
	PaymentStatus,
} from "@/generated/prisma/enums";

extendZodWithOpenApi(z);

// --- Order Item Schema ---
export const orderItemSchema = z.object({
	id: z
		.string()
		.uuid()
		.openapi({ example: "550e8400-e29b-41d4-a716-446655440000" }),
	menuItemId: z
		.string()
		.openapi({ description: "ID of the menu item ordered" }),
	quantity: z.number().int().min(1).openapi({ example: 2 }),
	price: z
		.union([z.string(), z.number()])
		.transform((val) => new Prisma.Decimal(val))
		.openapi({ description: "Price per unit at time of order", example: 12.5 }),
	notes: z.string().nullable().openapi({ example: "No onions please" }),
});

// --- Main Order Schema ---
export const orderSchema = z.object({
	id: z.string().openapi({ example: "order-uuid-123" }),
	shortId: z.number().int().openapi({
		description: "Auto-incrementing human-readable ID",
		example: 101,
	}),
	status: z.enum(OrderStatus).openapi({ example: "PENDING" }),

	subTotal: z
		.union([z.string(), z.number()])
		.transform((val) => new Prisma.Decimal(val))
		.openapi({ example: 25.0 }),
	taxAmount: z
		.union([z.string(), z.number()])
		.transform((val) => new Prisma.Decimal(val))
		.default(new Prisma.Decimal(0))
		.openapi({ example: 3.25 }),
	discount: z
		.union([z.string(), z.number()])
		.transform((val) => new Prisma.Decimal(val))
		.default(new Prisma.Decimal(0))
		.openapi({ example: 0 }),
	grandTotal: z
		.union([z.string(), z.number()])
		.transform((val) => new Prisma.Decimal(val))
		.openapi({ example: 28.25 }),

	paymentMethod: z.enum(PaymentMethod).openapi({ example: "KHALTI" }),
	paymentStatus: z.enum(PaymentStatus).openapi({ example: "UNPAID" }),

	userId: z.string().openapi({ description: "Customer ID" }),
	phone: z.string().min(10).openapi({ example: "98XXXXXXXX" }),
	address: z.string().min(5).openapi({ example: "Damak, Jhapa" }),
	orderNote: z.string().nullable().openapi({ example: "Ring bell on arrival" }),

	processedById: z
		.string()
		.uuid()
		.nullable()
		.openapi({ description: "Staff ID who handled the order" }),
	createdAt: z.date(),
	updatedAt: z.date(),
});

// --- Specific Schemas for API Actions ---

// When creating an order, we usually send an array of items (menuItemId + quantity)
export const CreateOrderSchema = z.object({
	paymentMethod: z.enum(PaymentMethod).default(PaymentMethod.CASH),
	phone: z.string().min(10),
	address: z.string().min(5),
	orderNote: z.string().optional(),
	items: z
		.array(
			z.object({
				menuItemId: z.string(),
				quantity: z.number().int().min(1),
				notes: z.string().optional(),
			}),
		)
		.min(1, "Order must have at least one item"),
});

// For staff to update status or payment
export const UpdateOrderStatusSchema = z.object({
	status: z.enum(OrderStatus).optional(),
	paymentStatus: z.enum(PaymentStatus).optional(),
	processedById: z.string().uuid().optional(),
});

export const OrderMetadataSchema = orderSchema.omit({
	id: true,
	shortId: true,
	status: true,
	userId: true,
	processedById: true,
	createdAt: true,
	updatedAt: true,
	paymentStatus: true,
	taxAmount: true,
});

export const OrderItemInputSchema = orderItemSchema.omit({
	id: true,
});

// --- Types ---
export type Order = z.infer<typeof orderSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;
export type CreateOrder = z.infer<typeof CreateOrderSchema>;
export type UpdateOrderStatus = z.infer<typeof UpdateOrderStatusSchema>;
export type OrderMetadataInput = z.infer<typeof OrderMetadataSchema>;
export type OrderItemInput = z.infer<typeof OrderItemInputSchema>;
