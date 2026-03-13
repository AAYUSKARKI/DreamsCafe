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
	const mockOrderInput = {
		phone: "9812345678",
		address: "Biratchowk",
		paymentMethod: "CASH",
		items: [{ menuItemId: "m1", quantity: 2, notes: "No onions" }],
	};

	beforeEach(() => {
		vi.clearAllMocks();
		orderRepositoryInstance = new OrderRepository();
		menuItemRepositoryInstance = new MenuItemRepository();
		orderServiceInstance = new OrderService(
			orderRepositoryInstance,
			menuItemRepositoryInstance,
		);
	});

	describe("createOrder", () => {
		it("calculates totals correctly and creates an order (Success)", async () => {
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
					id: "order-abc",
					...meta,
					userId: uid,
				}),
			);

			const result = await orderServiceInstance.createOrder(
				userId,
				mockOrderInput as any,
			);

			expect(result.statusCode).toEqual(StatusCodes.CREATED);
			const data = (result as any).data;
			expect(data.subTotal.toNumber()).toBe(200); // 100 * 2
			expect(data.grandTotal.toNumber()).toBe(200);
		});

		it("returns 400 if some items are missing/unavailable", async () => {
			(menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue(
				[],
			);
			const result = await orderServiceInstance.createOrder(
				userId,
				mockOrderInput as any,
			);
			expect(result.statusCode).toEqual(StatusCodes.BAD_REQUEST);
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
		});

		it("forbids a user from canceling an order that is already PREPARING", async () => {
			const mockOrder = { id: "o1", userId, status: "PREPARING" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);

			const result = await orderServiceInstance.cancelOrder(
				"o1",
				userId,
				"USER",
			);
			expect(result.statusCode).toEqual(StatusCodes.CONFLICT);
			expect(result.message).toContain("only cancel pending orders");
		});

		it("forbids a user from canceling someone else's order", async () => {
			const mockOrder = { id: "o1", userId: "other-user", status: "PENDING" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);

			const result = await orderServiceInstance.cancelOrder(
				"o1",
				userId,
				"USER",
			);
			expect(result.statusCode).toEqual(StatusCodes.FORBIDDEN);
		});

		it("allows an ADMIN to cancel any non-terminal order", async () => {
			const mockOrder = {
				id: "o1",
				userId: "other-user",
				status: "ON_THE_WAY",
			};
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);
			(orderRepositoryInstance.updateStatus as Mock).mockResolvedValue({
				...mockOrder,
				status: "CANCELLED",
			});

			const result = await orderServiceInstance.cancelOrder(
				"o1",
				"admin-1",
				"ADMIN",
			);
			expect(result.statusCode).toEqual(StatusCodes.OK);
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

		it("fails if order is COMPLETED (terminal state)", async () => {
			const mockOrder = { id: "o1", status: "COMPLETED" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);

			const result = await orderServiceInstance.applyDiscount("o1", {
				discount: 10,
			});
			expect(result.statusCode).toEqual(StatusCodes.CONFLICT);
		});
	});

	describe("refundOrder", () => {
		it("successfully refunds a PAID order", async () => {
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
		});

		it("fails to refund an UNPAID order", async () => {
			const mockOrder = { id: "o1", paymentStatus: "UNPAID" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);

			const result = await orderServiceInstance.refundOrder("o1");
			expect(result.statusCode).toEqual(StatusCodes.CONFLICT);
		});
	});

	describe("markAsPaid", () => {
		it("sets status to COMPLETED and payment to PAID", async () => {
			const mockOrder = { id: "o1", paymentStatus: "UNPAID" };
			(orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);
			(orderRepositoryInstance.updateStatus as Mock).mockResolvedValue({
				id: "o1",
				paymentStatus: "PAID",
				status: "COMPLETED",
			});

			const result = await orderServiceInstance.markAsPaid("o1", "cashier-123");

			expect(result.statusCode).toEqual(StatusCodes.OK);
			expect(result.data?.status).toBe("COMPLETED");
			expect(result.data?.paymentStatus).toBe("PAID");
		});
	});
});
