import type { Request, RequestHandler, Response } from "express";
import { StatusCodes } from "http-status-codes";
import {
	handleServiceResponse,
	ServiceResponse,
} from "@/common/utils/serviceResponse";
import { CreateOrderSchema } from "./orderModel";
import { orderService } from "./orderService";
import { AuthenticatedRequest } from "@/common/types/authRequest";

class OrderController {
	public createOrder: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const data = CreateOrderSchema.parse(req.body);
		const serviceResponse = await orderService.createOrder(user.id, data);
		return handleServiceResponse(serviceResponse, res);
	};

	public getOrderById: RequestHandler = async (req: Request, res: Response) => {
		const serviceResponse = await orderService.getOrderById(
			req.params.id as string,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	public getMyOrders: RequestHandler = async (req: Request, res: Response) => {
		const { user } = req as AuthenticatedRequest;
		const serviceResponse = await orderService.getUserOrderHistory(user.id);
		return handleServiceResponse(serviceResponse, res);
	};

	public markAsPaid: RequestHandler = async (req: Request, res: Response) => {
		const user = req.user;
		if (!user || (user.role !== "ADMIN" && user.role !== "CASHIER")) {
			return handleServiceResponse(
				ServiceResponse.failure("Unauthorized", null, StatusCodes.UNAUTHORIZED),
				res,
			);
		}
		const orderId = req.params.id as string;
		const serviceResponse = await orderService.markAsPaid(orderId, user.id);
		return handleServiceResponse(serviceResponse, res);
	};
}

export const orderController = new OrderController();
