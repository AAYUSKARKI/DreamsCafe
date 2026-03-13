import type { Request, RequestHandler, Response } from "express";
import { StatusCodes } from "http-status-codes";
import type { AuthenticatedRequest } from "@/common/types/authRequest";
import {
	handleServiceResponse,
	ServiceResponse,
} from "@/common/utils/serviceResponse";
import {
	ApplyDiscountSchema,
	CancelOrderSchema,
	CreateOrderSchema,
	OrderQuerySchema,
	UpdateOrderStatusSchema,
} from "./orderModel";
import { orderService } from "./orderService";

class OrderController {
	// ─────────────────────────────────────────────
	// USER ENDPOINTS
	// ─────────────────────────────────────────────

	/** POST /orders — authenticated user places an order */
	public createOrder: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const data = CreateOrderSchema.parse(req.body);
		const serviceResponse = await orderService.createOrder(user.id, data);
		return handleServiceResponse(serviceResponse, res);
	};

	/** GET /orders/my-orders — user's own order history */
	public getMyOrders: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const serviceResponse = await orderService.getUserOrderHistory(user.id);
		return handleServiceResponse(serviceResponse, res);
	};

	/** GET /orders/:id — get order details (user sees their own, admin sees all) */
	public getOrderById: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const serviceResponse = await orderService.getOrderById(
			req.params.id as string,
		);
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

	/** PATCH /orders/:id/cancel — user cancels their own pending order */
	public cancelOrder: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		// body validated at route level via validateRequest
		const serviceResponse = await orderService.cancelOrder(
			req.params.id as string,
			user.id,
			user.role,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// ─────────────────────────────────────────────
	// STAFF / ADMIN ENDPOINTS
	// ─────────────────────────────────────────────

	/** GET /orders — admin: paginated list with filters */
	public getAllOrders: RequestHandler = async (req: Request, res: Response) => {
		const query = OrderQuerySchema.parse(req.query);
		const serviceResponse = await orderService.getAllOrders(query);
		return handleServiceResponse(serviceResponse, res);
	};

	/** GET /orders/stats — admin dashboard stats */
	public getStats: RequestHandler = async (req: Request, res: Response) => {
		const days = req.query.days ? Number(req.query.days) : 30;
		const serviceResponse = await orderService.getDashboardStats(days);
		return handleServiceResponse(serviceResponse, res);
	};

	/** PATCH /orders/:id/status — admin/cashier updates order status */
	public updateOrderStatus: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const { user } = req as AuthenticatedRequest;
		const { status } = UpdateOrderStatusSchema.parse(req.body);
		if (!status) {
			return handleServiceResponse(
				ServiceResponse.failure(
					"Status field is required",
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

	/** PATCH /orders/:id/pay — cashier/admin marks order as paid */
	public markAsPaid: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const serviceResponse = await orderService.markAsPaid(
			req.params.id as string,
			user.id,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	/** PATCH /orders/:id/discount — admin applies discount */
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

	/** PATCH /orders/:id/refund — admin processes refund */
	public refundOrder: RequestHandler = async (req: Request, res: Response) => {
		const serviceResponse = await orderService.refundOrder(
			req.params.id as string,
		);
		return handleServiceResponse(serviceResponse, res);
	};
}

export const orderController = new OrderController();
