import type { Request, RequestHandler, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { AuthenticatedRequest } from "@/common/types/authRequest";
import {
	handleServiceResponse,
	ServiceResponse,
} from "@/common/utils/serviceResponse";
import {
	ApplyDiscountSchema,
	CreateDeliveryOrderSchema,
	CreatePosOrderSchema,
	OrderQuerySchema,
	UpdateOrderStatusSchema,
} from "./orderModel";
import { orderService } from "./orderService";
import z from "zod";

class OrderController {
	// ─────────────────────────────────────────────
	// USER / CUSTOMER ENDPOINTS
	// ─────────────────────────────────────────────

	/** POST /orders/delivery — Authenticated user places a delivery order */
	public createDeliveryOrder: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const { user } = req as AuthenticatedRequest;
		const data = CreateDeliveryOrderSchema.parse(req.body);
		const serviceResponse = await orderService.createDeliveryOrder(
			user.id,
			data,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	/** GET /orders/my-orders — User's own order history */
	public getMyOrders: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const serviceResponse = await orderService.getUserOrderHistory(user.id);
		return handleServiceResponse(serviceResponse, res);
	};

	/** GET /orders/:id — Get order details (User sees own, Admin sees all) */
	public getOrderById: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const serviceResponse = await orderService.getOrderById(
			req.params.id as string,
		);

		// Authorization check
		if (
			serviceResponse.success &&
			serviceResponse.data &&
			user.role === "USER" &&
			(serviceResponse.data as any).userId !== user.id
		) {
			return handleServiceResponse(
				ServiceResponse.failure("Forbidden", null, StatusCodes.FORBIDDEN),
				res,
			);
		}
		return handleServiceResponse(serviceResponse, res);
	};

	/** GET /orders/top-items (public) */
	public getTopItems: RequestHandler = async (_req: Request, res: Response) => {
		const serviceResponse = await orderService.getTopItemIds();
		return handleServiceResponse(serviceResponse, res);
	};

	// ─────────────────────────────────────────────
	// STAFF / POS ENDPOINTS
	// ─────────────────────────────────────────────

	/** POST /orders/pos — Staff places an order via POS (Walk-in) */
	public createPosOrder: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const { user } = req as AuthenticatedRequest; // The Staff/Cashier
		const data = CreatePosOrderSchema.parse(req.body);
		const serviceResponse = await orderService.createPosOrder(user.id, data);
		return handleServiceResponse(serviceResponse, res);
	};

	/** PATCH /orders/:id/pay — Cashier/Admin marks order as paid */
	public markAsPaid: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const serviceResponse = await orderService.markAsPaid(
			req.params.id as string,
			user.id,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// ─────────────────────────────────────────────
	// ADMIN / MANAGEMENT ENDPOINTS
	// ─────────────────────────────────────────────

	/** GET /orders — Admin: Paginated list with filters */
	public getAllOrders: RequestHandler = async (req: Request, res: Response) => {
		const query = OrderQuerySchema.parse(req.query);
		const serviceResponse = await orderService.getAllOrders(query);
		return handleServiceResponse(serviceResponse, res);
	};

	/** GET /orders/stats — Admin dashboard stats */
	public getStats: RequestHandler = async (req: Request, res: Response) => {
		const days = z.coerce.number().int().min(1).max(365).catch(30).parse(req.query.days);
		const serviceResponse = await orderService.getDashboardStats(days);
		return handleServiceResponse(serviceResponse, res);
	};

	/** PATCH /orders/:id/status — Admin/Cashier updates order status */
	public updateOrderStatus: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const { user } = req as AuthenticatedRequest;
		const { status } = UpdateOrderStatusSchema.parse(req.body);

		if (!status) {
			return handleServiceResponse(
				ServiceResponse.failure(
					"Status is required",
					null,
					StatusCodes.BAD_REQUEST,
				),
				res,
			);
		}

		const serviceResponse = await orderService.updateOrderStatus(
			req.params.id as string,
			status,
			user.id,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	/** PATCH /orders/:id/cancel — User or Staff cancels order */
	public cancelOrder: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const serviceResponse = await orderService.cancelOrder(
			req.params.id as string,
			user.id,
			user.role,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	/** PATCH /orders/:id/discount — Admin applies discount */
	public applyDiscount: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const body = ApplyDiscountSchema.parse(req.body);
		const serviceResponse = await orderService.applyDiscount(
			req.params.id as string,
			body,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	/** PATCH /orders/:id/refund — Admin processes refund */
	public refundOrder: RequestHandler = async (req: Request, res: Response) => {
		const serviceResponse = await orderService.refundOrder(
			req.params.id as string,
		);
		return handleServiceResponse(serviceResponse, res);
	};
}

export const orderController = new OrderController();
