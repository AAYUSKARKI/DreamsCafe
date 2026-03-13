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
	let testMenuItemId: string;
	const testPhone = "9999999999";

	beforeAll(async () => {
		// 1. Get/Create User with required password
		const user =
			(await prisma.user.findFirst({ where: { role: Role.USER } })) ||
			(await prisma.user.create({
				data: {
					email: "test_user@dreamscafe.com",
					name: "Test User",
					role: Role.USER,
					password: "hashed_password_123",
				},
			}));

		// 2. Get/Create Admin
		const admin =
			(await prisma.user.findFirst({ where: { role: Role.ADMIN } })) ||
			(await prisma.user.create({
				data: {
					email: "admin_test@dreamscafe.com",
					name: "Admin User",
					role: Role.ADMIN,
					password: "hashed_password_456",
				},
			}));

		// 3. Ensure a Category exists for the MenuItem
		const category =
			(await prisma.category.findFirst()) ||
			(await prisma.category.create({ data: { name: "Test Category" } }));

		// 4. Get/Create Menu Item with required image
		const menu =
			(await prisma.menuItem.findFirst()) ||
			(await prisma.menuItem.create({
				data: {
					name: "Test Burger",
					price: 250,
					categoryId: category.id,
					image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add",
				},
			}));

		testUserId = user.id;
		testAdminId = admin.id;
		testMenuItemId = menu.id;
	});

	afterAll(async () => {
		// Cleanup test orders and items to keep DB clean
		const testOrders = await prisma.order.findMany({
			where: { phone: testPhone },
		});
		const ids = testOrders.map((o) => o.id);

		await prisma.orderItem.deleteMany({ where: { orderId: { in: ids } } });
		await prisma.order.deleteMany({ where: { id: { in: ids } } });
	});

	describe("POST /orders", () => {
		it("should return 201 when placing a valid order", async () => {
			mockUser = { id: testUserId, role: Role.USER };
			const payload = {
				phone: testPhone,
				address: "Biratnagar-12",
				paymentMethod: "CASH",
				items: [{ menuItemId: testMenuItemId, quantity: 2 }],
			};

			const response = await request(app).post("/orders").send(payload);
			expect(response.status).toBe(StatusCodes.CREATED);
			expect(response.body.data.phone).toBe(testPhone);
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

	describe("Role-Based Access Control (RBAC)", () => {
		it("GET /orders - returns 403 for regular USER", async () => {
			mockUser = { id: testUserId, role: Role.USER };
			const response = await request(app).get("/orders");
			expect(response.status).toBe(StatusCodes.FORBIDDEN);
		});

		it("GET /orders - returns 200 for ADMIN", async () => {
			mockUser = { id: testAdminId, role: Role.ADMIN };
			const response = await request(app).get("/orders");
			expect(response.status).toBe(StatusCodes.OK);
		});

		it("PATCH /orders/:id/pay - returns 200 for CASHIER", async () => {
			const order = await prisma.order.create({
				data: {
					userId: testUserId,
					phone: testPhone,
					address: "Cafe Counter",
					subTotal: 500,
					grandTotal: 500,
				},
			});

			mockUser = { id: testAdminId, role: Role.CASHIER };
			const response = await request(app).patch(`/orders/${order.id}/pay`);
			expect(response.status).toBe(StatusCodes.OK);
		});
	});

	describe("Admin Functional Routes", () => {
		it("PATCH /orders/:id/discount - applies discount successfully", async () => {
			const order = await prisma.order.create({
				data: {
					userId: testUserId,
					phone: testPhone,
					address: "Home Delivery",
					subTotal: 1000,
					grandTotal: 1000,
				},
			});

			mockUser = { id: testAdminId, role: Role.ADMIN };
			const response = await request(app)
				.patch(`/orders/${order.id}/discount`)
				.send({ discount: 50 });

			expect(response.status).toBe(StatusCodes.OK);
			expect(Number(response.body.data.grandTotal)).toBe(950);
		});

		it("GET /orders/stats - returns admin dashboard analytics", async () => {
			mockUser = { id: testAdminId, role: Role.ADMIN };
			const response = await request(app)
				.get("/orders/stats")
				.query({ days: 7 });
			expect(response.status).toBe(StatusCodes.OK);
			expect(response.body.data).toHaveProperty("totalRevenue");
		});

		it("PATCH /orders/:id/refund - marks order as refunded", async () => {
			const order = await prisma.order.create({
				data: {
					userId: testUserId,
					phone: testPhone,
					address: "Test",
					subTotal: 200,
					grandTotal: 200,
					paymentStatus: "PAID",
				},
			});

			mockUser = { id: testAdminId, role: Role.ADMIN };
			const response = await request(app).patch(`/orders/${order.id}/refund`);
			expect(response.status).toBe(StatusCodes.OK);
			expect(response.body.data.paymentStatus).toBe("REFUNDED");
		});
	});
});
