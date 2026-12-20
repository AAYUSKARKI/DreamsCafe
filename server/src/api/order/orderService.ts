import { StatusCodes } from "http-status-codes";
import logger from "@/common/utils/logger";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import { Prisma } from "@/generated/prisma/client";
import { MenuItemRepository } from "../menuItem/menuItemRepository";
import type {
	ApplyDiscount,
	CreateDeliveryOrder,
	CreatePosOrder,
	Order,
	OrderItemInput,
	OrderItemRequest,
	OrderMetadataInput,
	OrderQuery,
	OrderStats,
	PaginatedOrders,
} from "./orderModel";
import { OrderRepository } from "./orderRepository";

export class OrderService {
	private orderRepository: OrderRepository;
	private menuItemRepository: MenuItemRepository;

	constructor(
		orderRepository: OrderRepository = new OrderRepository(),
		menuItemRepository: MenuItemRepository = new MenuItemRepository(),
	) {
		this.orderRepository = orderRepository;
		this.menuItemRepository = menuItemRepository;
	}

	// ─────────────────────────────────────────────
	// CREATE - DELIVERY (Customer App)
	//

	async createDeliveryOrder(
		userId: string,
		data: CreateDeliveryOrder,
	): Promise<ServiceResponse<Order | null>> {
		const metadata: Partial<OrderMetadataInput> = {
			source: "DELIVERY",
			phone: data.phone,
			address: data.address,
			orderNote: data.orderNote ?? null,
			status: "PENDING",
			paymentStatus: "UNPAID",
		};

		return this.processOrderCreation(
			userId,
			data.items,
			metadata,
			data.paymentMethod,
		);
	}

	// ─────────────────────────────────────────────
	// CREATE - POS (Counter Staff)
	// ─────────────────────────────────────────────

	async createPosOrder(
		staffId: string,
		data: CreatePosOrder,
	): Promise<ServiceResponse<Order | null>> {
		const metadata: Partial<OrderMetadataInput> = {
			source: "POS",
			phone: null,
			address: null,
			orderNote: null,
			status: "COMPLETED", // POS orders are usually served immediately
			paymentStatus: "PAID", // POS is usually paid at counter
			processedById: staffId, // Track which cashier handled it
		};
		return this.processOrderCreation(
			null,
			data.items,
			metadata,
			data.paymentMethod,
		);
	}

	// ─────────────────────────────────────────────
	// INTERNAL CORE LOGIC (DRY)
	// ─────────────────────────────────────────────

	private async processOrderCreation(
		userId: string | null,
		items: OrderItemRequest[],
		meta: Partial<OrderMetadataInput>,
		paymentMethod: any,
	): Promise<ServiceResponse<Order | null>> {
		try {
			const menuItemIds = items.map((item) => item.menuItemId);
			const menuItems =
				await this.menuItemRepository.findAvailableByIds(menuItemIds);

			if (menuItems.length !== menuItemIds.length) {
				return ServiceResponse.failure(
					"One or more items are unavailable",
					null,
					StatusCodes.BAD_REQUEST,
				);
			}

			const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));
			let totalAmount = new Prisma.Decimal(0);

			const orderItemsData: OrderItemInput[] = items.map((item) => {
				const menuItem = menuItemMap.get(item.menuItemId)!;
				const unitPrice = new Prisma.Decimal(menuItem.price);
				totalAmount = totalAmount.add(unitPrice.mul(item.quantity));

				return {
					menuItemId: item.menuItemId,
					quantity: item.quantity,
					price: unitPrice,
					notes: item.notes ?? null,
				};
			});

			const finalMetadata: OrderMetadataInput = {
				source: meta.source!,
				phone: meta.phone ?? null,
				address: meta.address ?? null,
				orderNote: meta.orderNote ?? null,
				paymentMethod: paymentMethod,
				status: meta.status || "PENDING",
				paymentStatus: meta.paymentStatus || "UNPAID",
				subTotal: totalAmount,
				discount: new Prisma.Decimal(0),
				grandTotal: totalAmount,
				processedById: meta.processedById ?? null,
			};

			const order = await this.orderRepository.createOrder(
				userId,
				finalMetadata,
				orderItemsData,
			);

			return ServiceResponse.success(
				"Order placed",
				order,
				StatusCodes.CREATED,
			);
		} catch (error) {
			logger.error("Order process error:", error);
			return ServiceResponse.failure(
				"Failed to create order",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// READ — USER
	// ─────────────────────────────────────────────

	async getOrderById(id: string): Promise<ServiceResponse<Order | null>> {
		try {
			const order = await this.orderRepository.findById(id);
			if (!order)
				return ServiceResponse.failure(
					"Order not found",
					null,
					StatusCodes.NOT_FOUND,
				);

			return ServiceResponse.success(
				"Order retrieved successfully",
				order,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error retrieving order:", error);
			return ServiceResponse.failure(
				"Error retrieving order",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async getOrderByShortId(
		shortId: number,
	): Promise<ServiceResponse<Order | null>> {
		try {
			const order = await this.orderRepository.findByShortId(shortId);
			if (!order)
				return ServiceResponse.failure(
					"Order not found",
					null,
					StatusCodes.NOT_FOUND,
				);

			return ServiceResponse.success(
				"Order retrieved successfully",
				order,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error retrieving order by shortId:", error);
			return ServiceResponse.failure(
				"Error retrieving order",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async getUserOrderHistory(
		userId: string,
	): Promise<ServiceResponse<Order[] | null>> {
		try {
			const orders = await this.orderRepository.getUserOrderHistory(userId);
			return ServiceResponse.success(
				"Order history retrieved successfully",
				orders,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error retrieving order history:", error);
			return ServiceResponse.failure(
				"Error retrieving order history",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// READ — ADMIN
	// ─────────────────────────────────────────────

	async getAllOrders(
		query: OrderQuery,
	): Promise<ServiceResponse<PaginatedOrders | null>> {
		try {
			const result = await this.orderRepository.findAll(query);
			return ServiceResponse.success(
				"Orders retrieved successfully",
				result,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error retrieving all orders:", error);
			return ServiceResponse.failure(
				"Error retrieving orders",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async getDashboardStats(
		trendDays = 30,
	): Promise<ServiceResponse<OrderStats | null>> {
		try {
			const stats = await this.orderRepository.getStats(trendDays);
			return ServiceResponse.success(
				"Dashboard stats retrieved",
				stats,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error retrieving dashboard stats:", error);
			return ServiceResponse.failure(
				"Error retrieving stats",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// MUTATIONS — STAFF/ADMIN
	// ─────────────────────────────────────────────

	async updateOrderStatus(
		orderId: string,
		status: string,
		actorId: string,
	): Promise<ServiceResponse<Order | null>> {
		try {
			const existing = await this.orderRepository.findById(orderId);
			if (!existing)
				return ServiceResponse.failure(
					"Order not found",
					null,
					StatusCodes.NOT_FOUND,
				);

			// Guard: cannot modify terminal orders
			if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
				return ServiceResponse.failure(
					`Cannot update a ${existing.status.toLowerCase()} order`,
					null,
					StatusCodes.CONFLICT,
				);
			}

			const updated = await this.orderRepository.updateStatus(orderId, {
				status: status as any,
				processedById: actorId,
			});

			return ServiceResponse.success(
				"Order status updated",
				updated,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error updating order status:", error);
			return ServiceResponse.failure(
				"Failed to update order status",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async markAsPaid(
		orderId: string,
		cashierId: string,
	): Promise<ServiceResponse<Order | null>> {
		try {
			const existing = await this.orderRepository.findById(orderId);
			if (!existing)
				return ServiceResponse.failure(
					"Order not found",
					null,
					StatusCodes.NOT_FOUND,
				);

			if (existing.paymentStatus === "PAID") {
				return ServiceResponse.failure(
					"Order is already marked as paid",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const updated = await this.orderRepository.updateStatus(orderId, {
				paymentStatus: "PAID",
				status: "COMPLETED",
				processedById: cashierId,
			});

			return ServiceResponse.success(
				"Payment recorded",
				updated,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error processing payment:", error);
			return ServiceResponse.failure(
				"Failed to process payment",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async cancelOrder(
		orderId: string,
		requesterId: string,
		requesterRole: string,
	): Promise<ServiceResponse<Order | null>> {
		try {
			const existing = await this.orderRepository.findById(orderId);
			if (!existing)
				return ServiceResponse.failure(
					"Order not found",
					null,
					StatusCodes.NOT_FOUND,
				);

			// Users can only cancel their own PENDING orders
			if (requesterRole === "USER" && existing.userId !== requesterId) {
				return ServiceResponse.failure(
					"Unauthorized",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
				return ServiceResponse.failure(
					`Cannot cancel a ${existing.status.toLowerCase()} order`,
					null,
					StatusCodes.CONFLICT,
				);
			}

			if (requesterRole === "USER" && existing.status !== "PENDING") {
				return ServiceResponse.failure(
					"You can only cancel pending orders",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const updated = await this.orderRepository.updateStatus(orderId, {
				status: "CANCELLED",
			});

			return ServiceResponse.success(
				"Order cancelled",
				updated,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error cancelling order:", error);
			return ServiceResponse.failure(
				"Failed to cancel order",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async applyDiscount(
		orderId: string,
		body: ApplyDiscount,
	): Promise<ServiceResponse<Order | null>> {
		try {
			const existing = await this.orderRepository.findById(orderId);
			if (!existing)
				return ServiceResponse.failure(
					"Order not found",
					null,
					StatusCodes.NOT_FOUND,
				);

			if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
				return ServiceResponse.failure(
					"Cannot apply discount to a terminal order",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const discountDecimal = new Prisma.Decimal(body.discount);
			const subTotal = new Prisma.Decimal(existing.subTotal);

			if (discountDecimal.greaterThan(subTotal)) {
				return ServiceResponse.failure(
					"Discount cannot exceed order subtotal",
					null,
					StatusCodes.BAD_REQUEST,
				);
			}

			const grandTotal = subTotal.sub(discountDecimal);
			const updated = await this.orderRepository.applyDiscount(
				orderId,
				discountDecimal,
				grandTotal,
			);

			return ServiceResponse.success(
				"Discount applied",
				updated,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error applying discount:", error);
			return ServiceResponse.failure(
				"Failed to apply discount",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async refundOrder(orderId: string): Promise<ServiceResponse<Order | null>> {
		try {
			const existing = await this.orderRepository.findById(orderId);
			if (!existing)
				return ServiceResponse.failure(
					"Order not found",
					null,
					StatusCodes.NOT_FOUND,
				);

			if (existing.paymentStatus !== "PAID") {
				return ServiceResponse.failure(
					"Only paid orders can be refunded",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const updated = await this.orderRepository.updateStatus(orderId, {
				paymentStatus: "REFUNDED",
				status: "CANCELLED",
			});

			return ServiceResponse.success("Order refunded", updated, StatusCodes.OK);
		} catch (error) {
			logger.error("Error refunding order:", error);
			return ServiceResponse.failure(
				"Failed to refund order",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}
}

export const orderService = new OrderService();
