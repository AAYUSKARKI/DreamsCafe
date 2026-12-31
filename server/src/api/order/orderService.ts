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
	UpdateOrderStatus,
} from "./orderModel";
import { OrderRepository } from "./orderRepository";

type OrderStatusValue = NonNullable<UpdateOrderStatus["status"]>;

/** The only forward step allowed from each status */
const NEXT_STATUS: Partial<Record<OrderStatusValue, OrderStatusValue>> = {
	PENDING: "CONFIRMED",
	CONFIRMED: "PREPARING",
	PREPARING: "ON_THE_WAY",
	ON_THE_WAY: "COMPLETED",
};

/** Order fields the service decides before totals are calculated */
type OrderDraft = Omit<
	OrderMetadataInput,
	"subTotal" | "discount" | "grandTotal"
>;

// ─────────────────────────────────────────────
// SERIALIZATION (Prisma Decimal → string)
// ─────────────────────────────────────────────

function serializeOrder<
	TItem extends { price: Prisma.Decimal },
	TOrder extends {
		subTotal: Prisma.Decimal;
		discount: Prisma.Decimal;
		grandTotal: Prisma.Decimal;
	},
>(order: TOrder & { items: TItem[] }) {
	const { subTotal, discount, grandTotal, items, ...rest } = order;

	return {
		...rest,
		subTotal: subTotal.toFixed(2),
		discount: discount.toFixed(2),
		grandTotal: grandTotal.toFixed(2),
		items: items.map(({ price, ...item }) => ({
			...item,
			price: price.toFixed(2),
		})),
	};
}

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
	// ─────────────────────────────────────────────

	async createDeliveryOrder(
		userId: string,
		data: CreateDeliveryOrder,
	): Promise<ServiceResponse<Order | null>> {
		return this.processOrderCreation(userId, data.items, {
			source: "DELIVERY",
			phone: data.phone,
			address: data.address,
			orderNote: data.orderNote ?? null,
			paymentMethod: data.paymentMethod,
			status: "PENDING",
			paymentStatus: "UNPAID",
			processedById: null,
		});
	}

	// ─────────────────────────────────────────────
	// CREATE - POS (Counter Staff)
	// ─────────────────────────────────────────────

	async createPosOrder(
		staffId: string,
		data: CreatePosOrder,
	): Promise<ServiceResponse<Order | null>> {
		const draft: OrderDraft = {
			source: "POS",
			phone: null,
			address: null,
			orderNote: null,
			paymentMethod: data.paymentMethod,
			status: "COMPLETED", // served immediately
			paymentStatus: "PAID", // paid at counter
			processedById: staffId,
		};

		return this.processOrderCreation(null, data.items, draft, data.discount);
	}

	// ─────────────────────────────────────────────
	// INTERNAL CORE LOGIC
	// ─────────────────────────────────────────────

	private async processOrderCreation(
		userId: string | null,
		items: OrderItemRequest[],
		draft: OrderDraft,
		discountInput = 0,
	): Promise<ServiceResponse<Order | null>> {
		try {
			// The same menu item can appear twice with different variants
			const menuItemIds = [...new Set(items.map((item) => item.menuItemId))];
			const menuItems =
				await this.menuItemRepository.findAvailableByIds(menuItemIds);

			if (
				menuItems.length !== menuItemIds.length ||
				menuItems.some((m) => !m.category.isActive) // hidden category
			) {
				return ServiceResponse.failure(
					"One or more items are unavailable",
					null,
					StatusCodes.BAD_REQUEST,
				);
			}

			const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));
			const orderItemsData: OrderItemInput[] = [];
			let subTotal = new Prisma.Decimal(0);

			for (const item of items) {
				const menuItem = menuItemMap.get(item.menuItemId)!;
				const variant = item.variantId
					? menuItem.variants.find(
						(v) => v.id === item.variantId && v.isAvailable,
					)
					: undefined;

				// Rejects unknown variants and variants of another menu item
				if (item.variantId && !variant) {
					return ServiceResponse.failure(
						`Selected option for ${menuItem.name} is unavailable`,
						null,
						StatusCodes.BAD_REQUEST,
					);
				}

				// A variant price replaces the base price
				const unitPrice = new Prisma.Decimal(variant?.price ?? menuItem.price);
				subTotal = subTotal.add(unitPrice.mul(item.quantity));

				orderItemsData.push({
					menuItemId: item.menuItemId,
					variantId: variant?.id ?? null,
					itemName: menuItem.name,
					variantName: variant?.name ?? null,
					quantity: item.quantity,
					price: unitPrice.toFixed(2),
					notes: item.notes ?? null,
				});
			}

			const discount = new Prisma.Decimal(discountInput).toDecimalPlaces(2);
			if (discount.greaterThan(subTotal)) {
				return ServiceResponse.failure(
					"Discount cannot exceed order subtotal",
					null,
					StatusCodes.BAD_REQUEST,
				);
			}

			const order = await this.orderRepository.createOrder(
				userId,
				{
					...draft,
					subTotal: subTotal.toFixed(2),
					discount: discount.toFixed(2),
					grandTotal: subTotal.sub(discount).toFixed(2),
				},
				orderItemsData,
			);

			return ServiceResponse.success(
				"Order placed",
				serializeOrder(order),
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
			if (!order) return this.notFound();

			return ServiceResponse.success(
				"Order retrieved successfully",
				serializeOrder(order),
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
			if (!order) return this.notFound();

			return ServiceResponse.success(
				"Order retrieved successfully",
				serializeOrder(order),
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
				orders.map((order) => serializeOrder(order)),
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

	async getTopItemIds(): Promise<ServiceResponse<string[] | null>> {
		try {
			const ids = await this.orderRepository.findTopItemIds();
			return ServiceResponse.success("Top items retrieved", ids, StatusCodes.OK);
		} catch (error) {
			logger.error("Error retrieving top items:", error);
			return ServiceResponse.failure(
				"Error retrieving top items",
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
			const { data, meta } = await this.orderRepository.findAll(query);

			return ServiceResponse.success(
				"Orders retrieved successfully",
				{ data: data.map((order) => serializeOrder(order)), meta },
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
		status: OrderStatusValue,
		actorId: string,
	): Promise<ServiceResponse<Order | null>> {
		try {
			const existing = await this.orderRepository.findById(orderId);
			if (!existing) return this.notFound();

			if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
				return this.conflict(
					`Cannot update a ${existing.status.toLowerCase()} order`,
				);
			}

			if (status === "CANCELLED" && existing.paymentStatus === "PAID") {
				return this.conflict("Paid orders must be refunded instead");
			}

			if (status !== "CANCELLED" && status !== NEXT_STATUS[existing.status]) {
				return this.conflict(
					`Cannot move an order from ${existing.status} to ${status}`,
				);
			}

			const updated = await this.orderRepository.updateStatus(orderId, {
				status,
				processedById: actorId,
			});

			return ServiceResponse.success(
				"Order status updated",
				serializeOrder(updated),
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
			if (!existing) return this.notFound();

			if (existing.paymentStatus === "PAID") {
				return this.conflict("Order is already marked as paid");
			}

			if (
				existing.paymentStatus === "REFUNDED" ||
				existing.status === "CANCELLED"
			) {
				return this.conflict("Cannot take payment for this order");
			}

			const updated = await this.orderRepository.updateStatus(orderId, {
				// Payment only: a prepaid delivery still has to be prepared
				paymentStatus: "PAID",
				processedById: cashierId,
			});

			return ServiceResponse.success(
				"Payment recorded",
				serializeOrder(updated),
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
			if (!existing) return this.notFound();

			// Users can only cancel their own PENDING orders
			if (requesterRole === "USER" && existing.userId !== requesterId) {
				return ServiceResponse.failure(
					"Unauthorized",
					null,
					StatusCodes.FORBIDDEN,
				);
			}

			if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
				return this.conflict(
					`Cannot cancel a ${existing.status.toLowerCase()} order`,
				);
			}

			if (requesterRole === "USER" && existing.status !== "PENDING") {
				return this.conflict("You can only cancel pending orders");
			}

			if (existing.paymentStatus === "PAID") {
				return this.conflict("Paid orders must be refunded instead");
			}

			const updated = await this.orderRepository.updateStatus(orderId, {
				status: "CANCELLED",
			});

			return ServiceResponse.success(
				"Order cancelled",
				serializeOrder(updated),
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
			if (!existing) return this.notFound();

			if (existing.status === "COMPLETED" || existing.status === "CANCELLED") {
				return this.conflict("Cannot apply discount to a terminal order");
			}

			if (existing.paymentStatus !== "UNPAID") {
				return this.conflict("Discounts can only be applied to unpaid orders");
			}

			const discount = new Prisma.Decimal(body.discount).toDecimalPlaces(2);
			const subTotal = new Prisma.Decimal(existing.subTotal);

			if (discount.greaterThan(subTotal)) {
				return ServiceResponse.failure(
					"Discount cannot exceed order subtotal",
					null,
					StatusCodes.BAD_REQUEST,
				);
			}

			const updated = await this.orderRepository.applyDiscount(
				orderId,
				discount,
				subTotal.sub(discount),
			);

			return ServiceResponse.success(
				"Discount applied",
				serializeOrder(updated),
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
			if (!existing) return this.notFound();

			if (existing.paymentStatus !== "PAID") {
				return this.conflict("Only paid orders can be refunded");
			}

			const updated = await this.orderRepository.updateStatus(orderId, {
				paymentStatus: "REFUNDED",
				status: "CANCELLED",
			});

			return ServiceResponse.success(
				"Order refunded",
				serializeOrder(updated),
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error refunding order:", error);
			return ServiceResponse.failure(
				"Failed to refund order",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// HELPERS
	// ─────────────────────────────────────────────

	private notFound(): ServiceResponse<null> {
		return ServiceResponse.failure(
			"Order not found",
			null,
			StatusCodes.NOT_FOUND,
		);
	}

	private conflict(message: string): ServiceResponse<null> {
		return ServiceResponse.failure(message, null, StatusCodes.CONFLICT);
	}
}

export const orderService = new OrderService();