import { StatusCodes } from "http-status-codes";
import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { Prisma } from "@/generated/prisma/client";
import { MenuItemRepository } from "../../menuItem/menuItemRepository";
import { OrderRepository } from "../orderRepository";
import { OrderService } from "../orderService";

vi.mock("@/common/utils/logger", () => ({
	default: {
		error: vi.fn(),
		info: vi.fn(),
	},
}));

vi.mock("../orderRepository");
vi.mock("../../menuItem/menuItemRepository");

describe("OrderService", () => {
	let orderServiceInstance: OrderService;
	let orderRepositoryInstance: OrderRepository;
	let menuItemRepositoryInstance: MenuItemRepository;

	const userId = "user-123";
	const staffId = "staff-456";

	beforeEach(() => {
		vi.clearAllMocks();
		orderRepositoryInstance = new OrderRepository();
		menuItemRepositoryInstance = new MenuItemRepository();
		orderServiceInstance = new OrderService(
			orderRepositoryInstance,
			menuItemRepositoryInstance,
		);
	});

	describe("createDeliveryOrder", () => {
		const deliveryInput = {
			phone: "9812345678",
			address: "Biratchowk",
			paymentMethod: "CASH",
			items: [{ menuItemId: "m1", quantity: 2, notes: "No onions" }],
		};

		it("calculates totals correctly and sets PENDING status for delivery", async () => {
			const mockMenuItem = {
				id: "m1",
				price: new Prisma.Decimal(100),
				isAvailable: true,
			};

			(menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue(
				[mockMenuItem],
			);
			(orderRepositoryInstance.createOrder as Mock).mockImplementation(
				async (uid, meta) => ({
					id: "order-delivery",
					...meta,
					userId: uid,
				}),
			);

			const result = await orderServiceInstance.createDeliveryOrder(
				userId,
				deliveryInput as any,
			);

			expect(result.statusCode).toEqual(StatusCodes.CREATED);
			const data = result.data as any;
			expect(data.source).toBe("DELIVERY");
			expect(data.status).toBe("PENDING");
			expect(data.subTotal.toNumber()).toBe(200); // 100 * 2
			expect(data.grandTotal.toNumber()).toBe(200);
		});
	});

	describe("createPosOrder", () => {
		const posInput = {
			paymentMethod: "FONEPAY",
			items: [{ menuItemId: "m1", quantity: 1 }],
		};

		it("automatically completes and marks as PAID for POS orders", async () => {
			const mockMenuItem = {
				id: "m1",
				price: new Prisma.Decimal(500),
				isAvailable: true,
			};

			(menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue(
				[mockMenuItem],
			);
			(orderRepositoryInstance.createOrder as Mock).mockImplementation(
				async (_, meta) => ({
					id: "order-pos",
					...meta,
				}),
			);

			const result = await orderServiceInstance.createPosOrder(
				staffId,
				posInput as any,
			);

			expect(result.statusCode).toEqual(StatusCodes.CREATED);
			const data = result.data as any;
			expect(data.source).toBe("POS");
			expect(data.status).toBe("COMPLETED");
			expect(data.paymentStatus).toBe("PAID");
			expect(data.processedById).toBe(staffId);
		});

		it("returns 400 if items are unavailable", async () => {
			(menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue(
				[],
			);

			const result = await orderServiceInstance.createPosOrder(
				staffId,
				posInput as any,
			);
			expect(result.statusCode).toEqual(StatusCodes.BAD_REQUEST);
			expect(result.message).toContain("unavailable");
		});
	});

	describe("cancelOrder (Business Logic)", () => {
		it("allows a user to cancel their own PENDING order", async () => {
			const mockOrder = { id: "o1", userId, status: "PENDING" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);
			(orderRepositoryInstance.updateStatus as Mock).mockResolvedValue({
				...mockOrder,
				status: "CANCELLED",
			});

			const result = await orderServiceInstance.cancelOrder(
				"o1",
				userId,
				"USER",
			);
			expect(result.statusCode).toEqual(StatusCodes.OK);
			expect(result.data?.status).toBe("CANCELLED");
		});

		it("forbids a user from canceling someone else's order", async () => {
			const mockOrder = { id: "o1", userId: "someone-else", status: "PENDING" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);

			const result = await orderServiceInstance.cancelOrder(
				"o1",
				userId,
				"USER",
			);
			expect(result.statusCode).toEqual(StatusCodes.FORBIDDEN);
		});

		it("prevents cancellation if the order is already COMPLETED", async () => {
			const mockOrder = { id: "o1", status: "COMPLETED" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);

			const result = await orderServiceInstance.cancelOrder(
				"o1",
				staffId,
				"ADMIN",
			);
			expect(result.statusCode).toEqual(StatusCodes.CONFLICT);
			expect(result.message).toContain("Cannot cancel a completed order");
		});
	});

	describe("applyDiscount", () => {
		it("successfully updates grand total when discount is valid", async () => {
			const mockOrder = {
				id: "o1",
				subTotal: new Prisma.Decimal(1000),
				status: "PENDING",
			};
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);
			(orderRepositoryInstance.applyDiscount as Mock).mockImplementation(
				(id, disc, grand) => ({
					...mockOrder,
					discount: disc,
					grandTotal: grand,
				}),
			);

			const result = await orderServiceInstance.applyDiscount("o1", {
				discount: 200,
			});

			expect(result.statusCode).toEqual(StatusCodes.OK);
			expect(result.data?.grandTotal.toNumber()).toBe(800);
		});

		it("returns 400 if discount exceeds subtotal", async () => {
			const mockOrder = {
				id: "o1",
				subTotal: new Prisma.Decimal(100),
				status: "PENDING",
			};
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);

			const result = await orderServiceInstance.applyDiscount("o1", {
				discount: 150,
			});
			expect(result.statusCode).toEqual(StatusCodes.BAD_REQUEST);
		});
	});

	describe("refundOrder", () => {
		it("successfully refunds a PAID order and cancels it", async () => {
			const mockOrder = {
				id: "o1",
				paymentStatus: "PAID",
				status: "COMPLETED",
			};
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);
			(orderRepositoryInstance.updateStatus as Mock).mockResolvedValue({
				...mockOrder,
				paymentStatus: "REFUNDED",
				status: "CANCELLED",
			});

			const result = await orderServiceInstance.refundOrder("o1");

			expect(result.statusCode).toEqual(StatusCodes.OK);
			expect(result.data?.paymentStatus).toBe("REFUNDED");
			expect(result.data?.status).toBe("CANCELLED");
		});
	});

	describe("markAsPaid", () => {
		it("sets status to COMPLETED and payment to PAID for existing orders", async () => {
			const mockOrder = { id: "o1", paymentStatus: "UNPAID" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);
			(orderRepositoryInstance.updateStatus as Mock).mockResolvedValue({
				id: "o1",
				paymentStatus: "PAID",
				status: "COMPLETED",
			});

			const result = await orderServiceInstance.markAsPaid("o1", staffId);

			expect(result.statusCode).toEqual(StatusCodes.OK);
			expect(result.data?.status).toBe("COMPLETED");
			expect(result.data?.paymentStatus).toBe("PAID");
		});
	});
});
