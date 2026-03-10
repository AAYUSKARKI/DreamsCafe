import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { verifyJWT } from "@/common/middleware/verifyJWT";
import { orderController } from "./orderController";
import { CreateOrderSchema, orderSchema } from "./orderModel";
import { z } from "zod";
import { validateRequest } from "@/common/utils/httpHandler";

export const orderRegistry = new OpenAPIRegistry();
export const orderRouter: Router = Router();

orderRegistry.register("Order", orderSchema);

// --- POST /orders ---
orderRegistry.registerPath({
    method: "post",
    path: "/orders",
    summary: "Place a new order",
    tags: ["Order"],
    security: [{ bearerAuth: [] }],
    request: {
        body: {
            content: { "application/json": { schema: CreateOrderSchema } },
        },
    },
    responses: createApiResponse(orderSchema, "Order placed", StatusCodes.CREATED),
});
orderRouter.post("/", verifyJWT, validateRequest(CreateOrderSchema), orderController.createOrder);

// --- GET /orders/my-orders ---
orderRegistry.registerPath({
    method: "get",
    path: "/orders/my-orders",
    summary: "Get current user's order history",
    tags: ["Order"],
    security: [{ bearerAuth: [] }],
    responses: createApiResponse(orderSchema.array(), "Success", StatusCodes.OK),
});
orderRouter.get("/my-orders", verifyJWT, orderController.getMyOrders);

// --- GET /orders/{id} ---
orderRegistry.registerPath({
    method: "get",
    path: "/orders/{id}",
    summary: "Get order details by ID",
    tags: ["Order"],
    security: [{ bearerAuth: [] }],
    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
    responses: createApiResponse(orderSchema, "Success", StatusCodes.OK),
});
orderRouter.get("/:id", verifyJWT, orderController.getOrderById);

// --- PATCH /orders/{id}/pay ---
orderRegistry.registerPath({
    method: "patch",
    path: "/orders/{id}/pay",
    summary: "Mark order as paid (Staff only)",
    tags: ["Order"],
    security: [{ bearerAuth: [] }],
    parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
    responses: createApiResponse(orderSchema, "Payment recorded", StatusCodes.OK),
});
orderRouter.patch("/:id/pay", verifyJWT, orderController.markAsPaid);