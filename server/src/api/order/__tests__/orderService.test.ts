import { StatusCodes } from "http-status-codes";
import { vi, describe, it, expect, beforeEach, type Mock } from "vitest";
import { Prisma } from "@/generated/prisma/client";
import { OrderService } from "../orderService";
import { OrderRepository } from "../orderRepository";
import { MenuItemRepository } from "../../menuItem/menuItemRepository";

// 1. Mock the Logger to keep test output clean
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
        items: [{ menuItemId: "m1", quantity: 2, notes: "No onions" }]
    };

    beforeEach(() => {
        vi.clearAllMocks();
        orderRepositoryInstance = new OrderRepository();
        menuItemRepositoryInstance = new MenuItemRepository();
        orderServiceInstance = new OrderService(orderRepositoryInstance, menuItemRepositoryInstance);
    });

    describe("createOrder", () => {
        it("calculates totals correctly and creates an order (Success)", async () => {
            const mockMenuItem = { 
                id: "m1", 
                price: new Prisma.Decimal(100), 
                isAvailable: true 
            };
            
            (menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue([mockMenuItem]);
            (orderRepositoryInstance.createOrder as Mock).mockImplementation(async (uid, meta) => ({
                id: "order-abc",
                ...meta,
                userId: uid,
            }));

            const result = await orderServiceInstance.createOrder(userId, mockOrderInput as any);

            expect(result.statusCode).toEqual(StatusCodes.CREATED);
            const data = (result as any).data;
            // Math: (100 * 2) = 200 Subtotal. 200 * 0.13 = 26 Tax. Total = 226.
            expect(data.subTotal.toNumber()).toBe(200);
            expect(data.taxAmount.toNumber()).toBe(26);
            expect(data.grandTotal.toNumber()).toBe(226);
        });

        it("returns BAD_REQUEST if items are missing or unavailable (Line 29)", async () => {
            (menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue([]);
            const result = await orderServiceInstance.createOrder(userId, mockOrderInput as any);
            
            expect(result.statusCode).toEqual(StatusCodes.BAD_REQUEST);
            expect(result.message).toContain("unavailable");
        });

        it("returns INTERNAL_SERVER_ERROR if mapping fails (Line 48/93)", async () => {
            // Force length check to pass, but ID mismatch to trigger the throw inside map
            (menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue([
                { id: "wrong-id", price: new Prisma.Decimal(10) }
            ]);

            const result = await orderServiceInstance.createOrder(userId, mockOrderInput as any);
            expect(result.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
        });

        it("returns 500 if repository fails", async () => {
            (menuItemRepositoryInstance.findAvailableByIds as Mock).mockRejectedValue(new Error("Database crash"));
            const result = await orderServiceInstance.createOrder(userId, mockOrderInput as any);
            expect(result.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
        });
    });

    describe("markAsPaid", () => {
        it("successfully updates order status", async () => {
            const updatedOrder = { id: "o1", status: "COMPLETED", paymentStatus: "PAID" };
            (orderRepositoryInstance.updateStatus as Mock).mockResolvedValue(updatedOrder);

            const result = await orderServiceInstance.markAsPaid("o1", "cashier-1");
            expect(result.statusCode).toEqual(StatusCodes.OK);
            expect(result.data).toEqual(updatedOrder);
        });

        it("returns 500 if updateStatus throws (Line 95-99)", async () => {
            (orderRepositoryInstance.updateStatus as Mock).mockRejectedValue(new Error("Fail"));
            const result = await orderServiceInstance.markAsPaid("o1", "c1");
            expect(result.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
        });
    });

    describe("getOrderById", () => {
        it("retrieves an order successfully", async () => {
            const mockOrder = { id: "o1" };
            (orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);

            const result = await orderServiceInstance.getOrderById("o1");
            expect(result.statusCode).toEqual(StatusCodes.OK);
            expect(result.data).toEqual(mockOrder);
        });

        it("returns 500 if findById throws", async () => {
            (orderRepositoryInstance.findById as Mock).mockRejectedValue(new Error("Fail"));
            const result = await orderServiceInstance.getOrderById("o1");
            expect(result.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
        });
    });

    describe("getUserOrderHistory", () => {
        it("retrieves order history successfully", async () => {
            const mockOrders = [{ id: "o1" }, { id: "o2" }];
            (orderRepositoryInstance.getUserOrderHistory as Mock).mockResolvedValue(mockOrders);

            const result = await orderServiceInstance.getUserOrderHistory("u1");
            expect(result.statusCode).toEqual(StatusCodes.OK);
            expect(result.data).toHaveLength(2);
        });

        it("returns 500 if getUserOrderHistory throws", async () => {
            (orderRepositoryInstance.getUserOrderHistory as Mock).mockRejectedValue(new Error("Fail"));
            const result = await orderServiceInstance.getUserOrderHistory("u1");
            expect(result.statusCode).toEqual(StatusCodes.INTERNAL_SERVER_ERROR);
        });
    });
});