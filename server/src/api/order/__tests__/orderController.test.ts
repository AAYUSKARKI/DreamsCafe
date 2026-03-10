import { StatusCodes } from "http-status-codes";
import { vi, describe, it, expect, beforeEach, type Mock } from "vitest";
import { orderController } from "../orderController";
import { orderService } from "../orderService";
import { ServiceResponse } from "@/common/utils/serviceResponse";

// Mock the service and the response handler
vi.mock("../orderService", () => ({
    orderService: {
        createOrder: vi.fn(),
        getOrderById: vi.fn(),
        getUserOrderHistory: vi.fn(),
        markAsPaid: vi.fn(),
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
    let mockRequest: any;
    let mockResponse: any;

    beforeEach(() => {
        vi.clearAllMocks();
        mockResponse = {
            status: vi.fn().mockReturnThis(),
            send: vi.fn().mockReturnThis(),
            json: vi.fn().mockReturnThis(),
        };
    });

    describe("createOrder", () => {
        it("returns 401 if user is missing", async () => {
            mockRequest = { user: null };
            await orderController.createOrder(mockRequest, mockResponse, vi.fn());
            expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED);
        });

        it("calls service and returns success", async () => {
            const mockInput = { phone: "9812345678", address: "Nepal", items: [{ menuItemId: "m1", quantity: 1 }], paymentMethod: "CASH" };
            mockRequest = { 
                user: { id: "u1" }, 
                body: mockInput 
            };
            
            const successResponse = ServiceResponse.success("Created", { id: "o1" }, StatusCodes.CREATED);
            (orderService.createOrder as Mock).mockResolvedValue(successResponse);

            await orderController.createOrder(mockRequest, mockResponse, vi.fn());

            expect(orderService.createOrder).toHaveBeenCalledWith("u1", expect.any(Object));
            expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.CREATED);
        });
    });

    describe("getMyOrders", () => {
        it("retrieves orders for the logged-in user", async () => {
            mockRequest = { user: { id: "u1" } };
            const successResponse = ServiceResponse.success("Found", [{ id: "o1" }], StatusCodes.OK);
            (orderService.getUserOrderHistory as Mock).mockResolvedValue(successResponse);

            await orderController.getMyOrders(mockRequest, mockResponse, vi.fn());

            expect(orderService.getUserOrderHistory).toHaveBeenCalledWith("u1");
            expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
        });
    });

    describe("markAsPaid", () => {
        it("marks an order as paid using the cashier's user ID", async () => {
            mockRequest = { 
                user: { id: "cashier-1" },
                params: { id: "order-123" } 
            };
            const successResponse = ServiceResponse.success("Paid", {}, StatusCodes.OK);
            (orderService.markAsPaid as Mock).mockResolvedValue(successResponse);

            await orderController.markAsPaid(mockRequest, mockResponse, vi.fn());

            expect(orderService.markAsPaid).toHaveBeenCalledWith("order-123", "cashier-1");
            expect(mockResponse.status).toHaveBeenCalledWith(StatusCodes.OK);
        });
    });
});