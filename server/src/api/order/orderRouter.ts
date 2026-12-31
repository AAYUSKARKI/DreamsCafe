import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { verifyJWT } from "@/common/middleware/verifyJWT";
import { checkRole } from "@/common/middleware/verifyRole";
import { validateRequest } from "@/common/utils/httpHandler";
import { Role } from "@/generated/prisma/enums";
import { orderController } from "./orderController";
import { z } from "zod";
import {
	ApplyDiscountSchema,
	CancelOrderSchema,
	CreateDeliveryOrderSchema,
	CreatePosOrderSchema,
	OrderQuerySchema,
	OrderStatsSchema,
	orderSchema,
	PaginatedOrdersSchema,
	UpdateOrderStatusSchema,
} from "./orderModel";

export const orderRegistry = new OpenAPIRegistry();
export const orderRouter: Router = Router();

orderRegistry.register("Order", orderSchema);

const bearerAuth = [{ bearerAuth: [] }];
const idParam = [
	{
		name: "id",
		in: "path" as const,
		required: true,
		schema: { type: "string" as const },
	},
];

// ─────────────────────────────────────────────
// ADMIN ONLY ROUTES
// ─────────────────────────────────────────────

// GET /orders — paginated list with filters
orderRegistry.registerPath({
	method: "get",
	path: "/orders",
	summary: "List all orders with filters and pagination (Admin only)",
	tags: ["Order"],
	security: bearerAuth,
	request: {
		query: OrderQuerySchema,
	},
	responses: createApiResponse(
		PaginatedOrdersSchema,
		"Paginated orders",
		StatusCodes.OK,
	),
});
orderRouter.get(
	"/",
	verifyJWT,
	checkRole([Role.ADMIN, Role.CASHIER]),
	orderController.getAllOrders,
);

// GET /orders/stats — admin dashboard stats
orderRegistry.registerPath({
	method: "get",
	path: "/orders/stats",
	summary: "Get order statistics for admin dashboard (Admin only)",
	tags: ["Order"],
	security: bearerAuth,
	parameters: [
		{
			name: "days",
			in: "query",
			description: "Number of days for revenue trend (default: 30)",
			schema: { type: "integer", default: 30 },
		},
	],
	responses: createApiResponse(
		OrderStatsSchema,
		"Dashboard statistics",
		StatusCodes.OK,
	),
});
orderRouter.get(
	"/stats",
	verifyJWT,
	checkRole([Role.ADMIN]),
	orderController.getStats,
);

// PATCH /orders/:id/discount — apply discount
orderRegistry.registerPath({
	method: "patch",
	path: "/orders/{id}/discount",
	summary: "Apply a discount to an order (Admin only)",
	tags: ["Order"],
	security: bearerAuth,
	parameters: idParam,
	request: {
		body: {
			content: { "application/json": { schema: ApplyDiscountSchema } },
		},
	},
	responses: createApiResponse(orderSchema, "Discount applied", StatusCodes.OK),
});
orderRouter.patch(
	"/:id/discount",
	verifyJWT,
	checkRole([Role.ADMIN]),
	validateRequest(ApplyDiscountSchema),
	orderController.applyDiscount,
);

// PATCH /orders/:id/refund — process refund
orderRegistry.registerPath({
	method: "patch",
	path: "/orders/{id}/refund",
	summary: "Refund a paid order (Admin only)",
	tags: ["Order"],
	security: bearerAuth,
	parameters: idParam,
	responses: createApiResponse(orderSchema, "Order refunded", StatusCodes.OK),
});
orderRouter.patch(
	"/:id/refund",
	verifyJWT,
	checkRole([Role.ADMIN]),
	orderController.refundOrder,
);

// ─────────────────────────────────────────────
// USER ROUTES
// ─────────────────────────────────────────────

// POST /orders/delivery — place delivery order by user
orderRegistry.registerPath({
	method: "post",
	path: "/orders/delivery",
	summary: "Place a new delivery order (Customer)",
	tags: ["Order"],
	security: bearerAuth,
	request: {
		body: {
			content: { "application/json": { schema: CreateDeliveryOrderSchema } },
		},
	},
	responses: createApiResponse(
		orderSchema,
		"Order placed",
		StatusCodes.CREATED,
	),
});
orderRouter.post(
	"/delivery",
	verifyJWT,
	validateRequest(CreateDeliveryOrderSchema),
	orderController.createDeliveryOrder,
);

// GET /orders/my-orders — user's own history
orderRegistry.registerPath({
	method: "get",
	path: "/orders/my-orders",
	summary: "Get authenticated user's order history",
	tags: ["Order"],
	security: bearerAuth,
	responses: createApiResponse(
		orderSchema.array(),
		"Order history",
		StatusCodes.OK,
	),
});
orderRouter.get("/my-orders", verifyJWT, orderController.getMyOrders);

orderRegistry.registerPath({
	method: "get",
	path: "/orders/top-items",
	summary: "Most ordered menu item IDs (public)",
	tags: ["Order"],
	responses: createApiResponse(z.array(z.uuid()), "Top item IDs", StatusCodes.OK),
});
orderRouter.get("/top-items", orderController.getTopItems);

// GET /orders/:id — get single order
orderRegistry.registerPath({
	method: "get",
	path: "/orders/{id}",
	summary: "Get order details by ID",
	tags: ["Order"],
	security: bearerAuth,
	parameters: idParam,
	responses: createApiResponse(orderSchema, "Order details", StatusCodes.OK),
});
orderRouter.get("/:id", verifyJWT, orderController.getOrderById);

// PATCH /orders/:id/cancel — user or staff cancels order
orderRegistry.registerPath({
	method: "patch",
	path: "/orders/{id}/cancel",
	summary: "Cancel an order",
	tags: ["Order"],
	security: bearerAuth,
	parameters: idParam,
	request: {
		body: {
			content: { "application/json": { schema: CancelOrderSchema } },
		},
	},
	responses: createApiResponse(orderSchema, "Order cancelled", StatusCodes.OK),
});
orderRouter.patch(
	"/:id/cancel",
	verifyJWT,
	validateRequest(CancelOrderSchema),
	orderController.cancelOrder,
);

// ─────────────────────────────────────────────
// STAFF / CASHIER ROUTES
// ─────────────────────────────────────────────

// POST /orders/pos — place order via POS (walk-in)
orderRegistry.registerPath({
	method: "post",
	path: "/orders/pos",
	summary: "Place a new POS order (Admin/Cashier)",
	tags: ["Order"],
	security: bearerAuth,
	request: {
		body: { content: { "application/json": { schema: CreatePosOrderSchema } } },
	},
	responses: createApiResponse(
		orderSchema,
		"POS Order created",
		StatusCodes.CREATED,
	),
});
orderRouter.post(
	"/pos",
	verifyJWT,
	checkRole([Role.ADMIN, Role.CASHIER]),
	validateRequest(CreatePosOrderSchema),
	orderController.createPosOrder,
);

// PATCH /orders/:id/pay — mark order as paid
orderRegistry.registerPath({
	method: "patch",
	path: "/orders/{id}/pay",
	summary: "Mark order as paid (Cashier / Admin only)",
	tags: ["Order"],
	security: bearerAuth,
	parameters: idParam,
	responses: createApiResponse(orderSchema, "Payment recorded", StatusCodes.OK),
});
orderRouter.patch(
	"/:id/pay",
	verifyJWT,
	checkRole([Role.ADMIN, Role.CASHIER]),
	orderController.markAsPaid,
);

// PATCH /orders/:id/status — update lifecycle status
orderRegistry.registerPath({
	method: "patch",
	path: "/orders/{id}/status",
	summary: "Update order status (Cashier / Admin only)",
	tags: ["Order"],
	security: bearerAuth,
	parameters: idParam,
	request: {
		body: {
			content: { "application/json": { schema: UpdateOrderStatusSchema } },
		},
	},
	responses: createApiResponse(
		orderSchema,
		"Order status updated",
		StatusCodes.OK,
	),
});
orderRouter.patch(
	"/:id/status",
	verifyJWT,
	checkRole([Role.ADMIN, Role.CASHIER]),
	validateRequest(UpdateOrderStatusSchema),
	orderController.updateOrderStatus,
);
