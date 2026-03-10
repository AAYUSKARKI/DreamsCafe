import { vi, describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import { StatusCodes } from "http-status-codes";
import { app } from "@/server";
import { prisma } from "@/common/lib/prisma";

// Global variable to hold a real user ID for foreign key compliance
let testUserId: string;

// Mock verifyJWT to bypass authentication and inject our real test user
vi.mock("@/common/middleware/verifyJWT", () => ({
  verifyJWT: (req: any, _res: any, next: any) => {
    req.user = { id: testUserId };
    next();
  },
}));

describe("Order API Integration", () => {
  let existingMenuItemId: string;
  const testPhone = "9876543210"; // Constant for easy cleanup

  beforeAll(async () => {
    // 1. Get a real user from your 'fresh' project
    const user = await prisma.user.findFirst();
    if (!user) {
      throw new Error("No users found in database. Integration tests require at least one user.");
    }
    testUserId = user.id;

    // 2. Get a real menu item
    const menuItem = await prisma.menuItem.findFirst({ where: { isAvailable: true } });
    if (!menuItem) {
      throw new Error("No menu items found. Please seed your database first.");
    }
    existingMenuItemId = menuItem.id;
  });

  afterAll(async () => {
    // Clean up test orders created during the run to keep DB fresh
    const testOrders = await prisma.order.findMany({ where: { phone: testPhone } });
    const orderIds = testOrders.map((o) => o.id);
    
    await prisma.orderItem.deleteMany({ where: { orderId: { in: orderIds } } });
    await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
  });

  describe("POST /orders", () => {
    it("should create a real order and return 201", async () => {
      const orderPayload = {
        phone: testPhone,
        address: "123 Test Street, Biratnagar",
        paymentMethod: "CASH",
        items: [
          { menuItemId: existingMenuItemId, quantity: 2, notes: "Extra spicy" }
        ]
      };

      const response = await request(app)
        .post("/orders")
        .send(orderPayload);

      expect(response.status).toBe(StatusCodes.CREATED);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty("id");
      expect(response.body.data.phone).toBe(testPhone);
    });

    it("should return 400 when phone number is missing", async () => {
      const invalidPayload = {
        address: "Kathmandu",
        paymentMethod: "CASH",
        items: [{ menuItemId: existingMenuItemId, quantity: 1 }]
      };

      const response = await request(app)
        .post("/orders")
        .send(invalidPayload);

      // This will hit the Zod validation in your controller
      expect(response.status).toBe(StatusCodes.BAD_REQUEST);
      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /orders/my-orders", () => {
    it("should retrieve the order history for the current user", async () => {
      const response = await request(app).get("/orders/my-orders");

      expect(response.status).toBe(StatusCodes.OK);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe("GET /orders/:id", () => {
    it("should retrieve a specific order by ID", async () => {
      // Find an order to query
      const order = await prisma.order.findFirst({ where: { userId: testUserId } });
      if (!order) return;

      const response = await request(app).get(`/orders/${order.id}`);

      expect(response.status).toBe(StatusCodes.OK);
      expect(response.body.data.id).toBe(order.id);
    });
  });
});