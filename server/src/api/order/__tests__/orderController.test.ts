import { StatusCodes } from "http-status-codes";
import { beforeEach, describe, expect, it, type Mock, vi } from "vitest";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import { orderController } from "../orderController";
import { orderService } from "../orderService";

// Helper for valid UUIDs to satisfy Zod validation
const VALID_USER_ID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_ORDER_ID = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";
const VALID_MENU_ITEM_ID = "6ba7b811-9dad-11d1-80b4-00c04fd430c8";

vi.mock("../orderService", () => ({
	orderService: {
		createDeliveryOrder: vi.fn(),
		createPosOrder: vi.fn(),
		getOrderById: vi.fn(),
		getUserOrderHistory: vi.fn(),
		markAsPaid: vi.fn(),
		cancelOrder: vi.fn(),
		getAllOrders: vi.fn(),
		getDashboardStats: vi.fn(),
		updateOrderStatus: vi.fn(),
		applyDiscount: vi.fn(),
		refundOrder: vi.fn(),
	},
}));

vi.mock("@/common/utils/serviceResponse", async () => {
	const actual = await vi.importActual("@/common/utils/serviceResponse");
	return {
		...actual,
		handleServiceResponse: vi.fn((serviceResponse, res) => {
			return res.status(serviceResponse.statusCode).send(serviceResponse);
		}),
	};
});

describe("OrderController", () => {
	let mockResponse: any;

	beforeEach(() => {
		vi.clearAllMocks();
		mockResponse = {
			status: vi.fn().mockReturnThis(),
			send: vi.fn().mockReturnThis(),
			json: vi.fn().mockReturnThis(),
		};
	});

	describe("createDeliveryOrder", () => {
		it("calls service with user id and delivery data", async () => {
			const mockInput = {
				phone: "9812345678",
				address: "Biratnagar",
				items: [{ menuItemId: VALID_MENU_ITEM_ID, quantity: 1 }],
				paymentMethod: "CASH",
			};
			const mockRequest = {
				user: { id: VALID_USER_ID },
				body: mockInput,
			} as any;

			(orderService.createDeliveryOrder as Mock).mockResolvedValue(
				ServiceResponse.success(
					"Created",
					{ id: VALID_ORDER_ID },
					StatusCodes.CREATED,
				),
			);

			await orderController.createDeliveryOrder(
				mockRequest,
				mockResponse,
				vi.fn(),
			);

			expect(orderService.createDeliveryOrder).toHaveBeenCalledWith(
				VALID_USER_ID,
				expect.objectContaining(mockInput),
			);
			expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.CREATED);
		});
	});

	describe("createPosOrder", () => {
		it("calls service with staff id and POS data", async () => {
			const mockInput = {
				items: [{ menuItemId: VALID_MENU_ITEM_ID, quantity: 2 }],
				paymentMethod: "FONEPAY",
			};
			const mockRequest = {
				user: { id: "staff-uuid" },
				body: mockInput,
			} as any;

			(orderService.createPosOrder as Mock).mockResolvedValue(
				ServiceResponse.success(
					"Created",
					{ id: VALID_ORDER_ID },
					StatusCodes.CREATED,
				),
			);

			await orderController.createPosOrder(mockRequest, mockResponse, vi.fn());

			expect(orderService.createPosOrder).toHaveBeenCalledWith(
				"staff-uuid",
				expect.objectContaining(mockInput),
			);
		});
	});

	describe("getOrderById", () => {
		it("allows a USER to see their own order", async () => {
			const mockRequest = {
				user: { id: VALID_USER_ID, role: "USER" },
				params: { id: VALID_ORDER_ID },
			} as any;

			const orderData = { id: VALID_ORDER_ID, userId: VALID_USER_ID };
			(orderService.getOrderById as Mock).mockResolvedValue(
				ServiceResponse.success("Found", orderData),
			);

			await orderController.getOrderById(mockRequest, mockResponse, vi.fn());

			expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
		});

		it("returns 403 if a USER tries to see someone else's order", async () => {
			const mockRequest = {
				user: { id: VALID_USER_ID, role: "USER" },
				params: { id: VALID_ORDER_ID },
			} as any;

			// Order belongs to "different-user"
			const orderData = { id: VALID_ORDER_ID, userId: "different-user" };
			(orderService.getOrderById as Mock).mockResolvedValue(
				ServiceResponse.success("Found", orderData),
			);

			await orderController.getOrderById(mockRequest, mockResponse, vi.fn());

			expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN);
		});

		it("allows an ADMIN to see any order", async () => {
			const mockRequest = {
				user: { id: "admin-id", role: "ADMIN" },
				params: { id: VALID_ORDER_ID },
			} as any;

			const orderData = { id: VALID_ORDER_ID, userId: "some-user" };
			(orderService.getOrderById as Mock).mockResolvedValue(
				ServiceResponse.success("Found", orderData),
			);

			await orderController.getOrderById(mockRequest, mockResponse, vi.fn());

			expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
		});
	});

	describe("cancelOrder", () => {
		it("passes user role and id to the service", async () => {
			const mockRequest = {
				user: { id: VALID_USER_ID, role: "USER" },
				params: { id: VALID_ORDER_ID },
			} as any;

			(orderService.cancelOrder as Mock).mockResolvedValue(
				ServiceResponse.success("Cancelled", {}),
			);

			await orderController.cancelOrder(mockRequest, mockResponse, vi.fn());

			expect(orderService.cancelOrder).toHaveBeenCalledWith(
				VALID_ORDER_ID,
				VALID_USER_ID,
				"USER",
			);
		});
	});

	describe("updateOrderStatus", () => {
		it("updates status when valid data is provided", async () => {
			const mockRequest = {
				user: { id: "staff-id" },
				params: { id: VALID_ORDER_ID },
				body: { status: "PREPARING" },
			} as any;

			(orderService.updateOrderStatus as Mock).mockResolvedValue(
				ServiceResponse.success("Updated", {}),
			);

			await orderController.updateOrderStatus(
				mockRequest,
				mockResponse,
				vi.fn(),
			);

			expect(orderService.updateOrderStatus).toHaveBeenCalledWith(
				VALID_ORDER_ID,
				"PREPARING",
				"staff-id",
			);
		});
	});
});
