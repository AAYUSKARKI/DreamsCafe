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

            (menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue([mockMenuItem]);
            (orderRepositoryInstance.createOrder as Mock).mockImplementation(
                async (uid, meta) => ({
                    id: "order-abc",
                    ...meta,
					taxAmount: new Prisma.Decimal(0), // Since tax logic is removed, set to 0 for test
                    userId: uid,
                }),
            );

            const result = await orderServiceInstance.createOrder(userId, mockOrderInput as any);

            expect(result.statusCode).toEqual(StatusCodes.CREATED);
            const data = (result as any).data;
            
            // NEW LOGIC: (100 * 2) = 200 Subtotal. Tax = 0. Total = 200.
            expect(data.subTotal.toNumber()).toBe(200);
            expect(data.taxAmount.toNumber()).toBe(0); 
            expect(data.grandTotal.toNumber()).toBe(200);
        });

        it("returns BAD_REQUEST if items are missing or unavailable", async () => {
            (menuItemRepositoryInstance.findAvailableByIds as Mock).mockResolvedValue([]);
            const result = await orderServiceInstance.createOrder(userId, mockOrderInput as any);
            expect(result.statusCode).toEqual(StatusCodes.BAD_REQUEST);
        });
    });

    describe("markAsPaid", () => {
        it("successfully updates order status", async () => {
            const mockOrder = { id: "o1", status: "PENDING" };
            const updatedOrder = {
                id: "o1",
                status: "COMPLETED",
                paymentStatus: "PAID",
            };

            // FIX: Must mock findById because Service now checks if order exists first
            (orderRepositoryInstance.findById as Mock).mockResolvedValue(mockOrder);
            (orderRepositoryInstance.updateStatus as Mock).mockResolvedValue(updatedOrder);

            const result = await orderServiceInstance.markAsPaid("o1", "cashier-1");
            
            expect(result.statusCode).toEqual(StatusCodes.OK);
            expect(result.data).toEqual(updatedOrder);
        });

        it("returns 404 if order to be paid is not found", async () => {
            (orderRepositoryInstance.findById as Mock).mockResolvedValue(null);

            const result = await orderServiceInstance.markAsPaid("non-existent", "c1");
            
            expect(result.statusCode).toEqual(StatusCodes.NOT_FOUND);
        });

        it("returns 500 if updateStatus throws", async () => {
            (orderRepositoryInstance.findById as Mock).mockResolvedValue({ id: "o1" });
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
    });

    describe("getUserOrderHistory", () => {
        it("retrieves order history successfully", async () => {
            const mockOrders = [{ id: "o1" }, { id: "o2" }];
            (orderRepositoryInstance.getUserOrderHistory as Mock).mockResolvedValue(mockOrders);

            const result = await orderServiceInstance.getUserOrderHistory("u1");
            expect(result.statusCode).toEqual(StatusCodes.OK);
            expect(result.data).toHaveLength(2);
        });
    });
});