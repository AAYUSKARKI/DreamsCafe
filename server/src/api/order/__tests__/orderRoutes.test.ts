import { StatusCodes } from "http-status-codes";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { prisma } from "@/common/lib/prisma";
import { Role } from "@/generated/prisma/enums";
import { app } from "@/server";

vi.setConfig({ testTimeout: 20000 });

// Mocking JWT to control the user and role dynamically per test
let mockUser: { id: string; role: Role } | null = null;

vi.mock("@/common/middleware/verifyJWT", () => ({
	verifyJWT: (req: any, _res: any, next: any) => {
		if (!mockUser) {
			return _res.status(StatusCodes.UNAUTHORIZED).send({
				success: false,
				message: "Unauthorized",
			});
		}
		req.user = mockUser;
		next();
	},
}));

describe("Order Routes Integration", () => {
	let testUserId: string;
	let testAdminId: string;
	let testCashierId: string;
	let testMenuItemId: string;
	const testPhone = "9999999999";

	beforeAll(async () => {
		// 1. Get/Create User
		const user = await prisma.user.upsert({
			where: { email: "test_user@dreamscafe.com" },
			update: {},
			create: {
				email: "test_user@dreamscafe.com",
				name: "Test User",
				role: Role.USER,
				password: "hashed_password_123",
			},
		});

		// 2. Get/Create Admin
		const admin = await prisma.user.upsert({
			where: { email: "admin_test@dreamscafe.com" },
			update: {},
			create: {
				email: "admin_test@dreamscafe.com",
				name: "Admin User",
				role: Role.ADMIN,
				password: "hashed_password_456",
			},
		});

		// 3. Get/Create Cashier
		const cashier = await prisma.user.upsert({
			where: { email: "cashier_test@dreamscafe.com" },
			update: {},
			create: {
				email: "cashier_test@dreamscafe.com",
				name: "Cashier User",
				role: Role.CASHIER,
				password: "hashed_password_789",
			},
		});

		// 4. Ensure Category and Menu Item exist
		const category = await prisma.category.upsert({
			where: { name: "Test Category" },
			update: {},
			create: { name: "Test Category" },
		});

		const menu = await prisma.menuItem.create({
			data: {
				name: `Test Burger ${Date.now()}`,
				price: 250,
				categoryId: category.id,
				image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add",
			},
		});

		testUserId = user.id;
		testAdminId = admin.id;
		testCashierId = cashier.id;
		testMenuItemId = menu.id;
	});

	afterAll(async () => {
		const testOrders = await prisma.order.findMany({
			where: { phone: testPhone },
		});
		const ids = testOrders.map((o) => o.id);
		await prisma.orderItem.deleteMany({ where: { orderId: { in: ids } } });
		await prisma.order.deleteMany({ where: { id: { in: ids } } });
	});

	describe("POST /orders/delivery", () => {
		it("should return 201 when placing a valid delivery order", async () => {
			mockUser = { id: testUserId, role: Role.USER };
			const payload = {
				phone: testPhone,
				address: "Biratnagar-12",
				paymentMethod: "CASH",
				items: [{ menuItemId: testMenuItemId, quantity: 2 }],
			};

			const response = await request(app)
				.post("/orders/delivery")
				.send(payload);

			expect(response.status).toBe(StatusCodes.CREATED);
			expect(response.body.success).toBe(true);
			expect(response.body.data).toHaveProperty("id");
			expect(response.body.data.phone).toBe(testPhone);
		});
	});

	describe("POST /orders/pos", () => {
		it("should return 201 for Admin/Cashier placing a POS order", async () => {
			mockUser = { id: testCashierId, role: Role.CASHIER };
			const payload = {
				items: [{ menuItemId: testMenuItemId, quantity: 1 }],
				paymentMethod: "CASH",
				phone: testPhone, // Optional for POS but used for cleanup
			};

			const response = await request(app).post("/orders/pos").send(payload);
			expect(response.status).toBe(StatusCodes.CREATED);
		});

		it("should return 403 if a regular USER tries to use POS", async () => {
			mockUser = { id: testUserId, role: Role.USER };
			const response = await request(app).post("/orders/pos").send({});
			expect(response.status).toBe(StatusCodes.FORBIDDEN);
		});
	});

	describe("GET /orders/my-orders", () => {
		it("should return order history for authenticated user", async () => {
			mockUser = { id: testUserId, role: Role.USER };
			const response = await request(app).get("/orders/my-orders");
			expect(response.status).toBe(StatusCodes.OK);
			expect(Array.isArray(response.body.data)).toBe(true);
		});
	});

	describe("Admin & Staff Functionality", () => {
		it("GET /orders - returns 200 for ADMIN", async () => {
			mockUser = { id: testAdminId, role: Role.ADMIN };
			const response = await request(app).get("/orders");
			expect(response.status).toBe(StatusCodes.OK);
		});

		it("PATCH /orders/:id/status - returns 200 for CASHIER", async () => {
			const order = await prisma.order.create({
				data: {
					userId: testUserId,
					phone: testPhone,
					address: "Cafe Counter",
					subTotal: 500,
					grandTotal: 500,
				},
			});

			mockUser = { id: testCashierId, role: Role.CASHIER };
			const response = await request(app)
				.patch(`/orders/${order.id}/status`)
				.send({ status: "PREPARING" });

			expect(response.status).toBe(StatusCodes.OK);
			expect(response.body.data.status).toBe("PREPARING");
		});

		it("GET /orders/stats - returns admin dashboard analytics", async () => {
			mockUser = { id: testAdminId, role: Role.ADMIN };
			const response = await request(app)
				.get("/orders/stats")
				.query({ days: 7 });
			expect(response.status).toBe(StatusCodes.OK);
			expect(response.body.data).toHaveProperty("totalRevenue");
		});
	});

	describe("Order Cancellation", () => {
		it("should allow a user to cancel their own order", async () => {
			const order = await prisma.order.create({
				data: {
					userId: testUserId,
					phone: testPhone,
					address: "Cancel Test",
					subTotal: 100,
					grandTotal: 100,
				},
			});

			mockUser = { id: testUserId, role: Role.USER };
			const response = await request(app)
				.patch(`/orders/${order.id}/cancel`)
				.send({ reason: "Changed my mind" });

			expect(response.status).toBe(StatusCodes.OK);
			expect(response.body.data.status).toBe("CANCELLED");
		});
	});
});
