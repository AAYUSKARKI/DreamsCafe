import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { verifyJWT } from "@/common/middleware/verifyJWT";
import { checkRole } from "@/common/middleware/verifyRole";
import { upload } from "@/common/middleware/multer"; // your multer instance
import { validateRequest } from "@/common/utils/httpHandler";
import { menuItemController } from "./menuItemController";
import {
	CreateMenuItemSchema,
	MenuItemResponseSchema,
	ToggleAvailabilitySchema,
	UpdateMenuItemSchema,
} from "./menuItemModel";
import { Role } from "@/generated/prisma/enums";

export const menuItemRegistry = new OpenAPIRegistry();
export const menuItemRouter: Router = Router();

menuItemRegistry.register("MenuItem", MenuItemResponseSchema);

const bearerAuth = [{ bearerAuth: [] }];
const idParam = [
	{
		name: "id",
		in: "path" as const,
		required: true,
		schema: { type: "string" as const, format: "uuid" },
	},
];

// ─────────────────────────────────────────────
// PUBLIC ROUTES
// ─────────────────────────────────────────────

// GET /menu-items
menuItemRegistry.registerPath({
	method: "get",
	path: "/menu-items",
	summary: "Get all menu items (supports filters, search, sorting)",
	tags: ["MenuItem"],
	parameters: [
		{ name: "categoryId", in: "query", schema: { type: "string" } },
		{ name: "isVeg", in: "query", schema: { type: "boolean" } },
		{ name: "isAvailable", in: "query", schema: { type: "boolean" } },
		{ name: "search", in: "query", schema: { type: "string" } },
		{
			name: "sortBy",
			in: "query",
			schema: { type: "string", enum: ["name", "price", "createdAt"] },
		},
		{
			name: "sortOrder",
			in: "query",
			schema: { type: "string", enum: ["asc", "desc"] },
		},
	],
	responses: createApiResponse(
		MenuItemResponseSchema.array(),
		"Success",
		StatusCodes.OK,
	),
});
menuItemRouter.get("/", menuItemController.getAllMenuItems);

// GET /menu-items/category/:categoryId
menuItemRegistry.registerPath({
	method: "get",
	path: "/menu-items/category/{categoryId}",
	summary: "Get all available menu items in a specific category",
	tags: ["MenuItem"],
	parameters: [
		{
			name: "categoryId",
			in: "path",
			required: true,
			schema: { type: "string", format: "uuid" },
		},
	],
	responses: createApiResponse(
		MenuItemResponseSchema.array(),
		"Success",
		StatusCodes.OK,
	),
});
menuItemRouter.get(
	"/category/:categoryId",
	menuItemController.getByCategory,
);

// GET /menu-items/:id
menuItemRegistry.registerPath({
	method: "get",
	path: "/menu-items/{id}",
	summary: "Get a single menu item by ID",
	tags: ["MenuItem"],
	parameters: idParam,
	responses: createApiResponse(
		MenuItemResponseSchema,
		"Success",
		StatusCodes.OK,
	),
});
menuItemRouter.get("/:id", menuItemController.getMenuItemById);

// ─────────────────────────────────────────────
// ADMIN ROUTES
// ─────────────────────────────────────────────

// POST /menu-items  (multipart/form-data)
menuItemRegistry.registerPath({
	method: "post",
	path: "/menu-items",
	summary: "Create a new menu item (Admin only) — multipart/form-data",
	tags: ["MenuItem"],
	security: bearerAuth,
	request: {
		body: {
			content: {
				"multipart/form-data": {
					schema: {
						type: "object",
						required: ["name", "price", "categoryId", "image"],
						properties: {
							name: { type: "string" },
							description: { type: "string" },
							price: { type: "number" },
							isVeg: { type: "boolean" },
							isAvailable: { type: "boolean" },
							categoryId: { type: "string", format: "uuid" },
							image: { type: "string", format: "binary" },
						},
					},
				},
			},
		},
	},
	responses: createApiResponse(
		MenuItemResponseSchema,
		"Menu item created",
		StatusCodes.CREATED,
	),
});
menuItemRouter.post(
	"/",
	verifyJWT,
	checkRole([Role.ADMIN]),
	upload.single("image"),
	menuItemController.createMenuItem,
);

// PATCH /menu-items/:id  (multipart/form-data — image is optional)
menuItemRegistry.registerPath({
	method: "patch",
	path: "/menu-items/{id}",
	summary: "Update a menu item (Admin only) — optionally replace image",
	tags: ["MenuItem"],
	security: bearerAuth,
	parameters: idParam,
	request: {
		body: {
			content: {
				"multipart/form-data": {
					schema: {
						type: "object",
						properties: {
							name: { type: "string" },
							description: { type: "string" },
							price: { type: "number" },
							isVeg: { type: "boolean" },
							isAvailable: { type: "boolean" },
							categoryId: { type: "string", format: "uuid" },
							image: { type: "string", format: "binary" },
						},
					},
				},
			},
		},
	},
	responses: createApiResponse(
		MenuItemResponseSchema,
		"Menu item updated",
		StatusCodes.OK,
	),
});
menuItemRouter.patch(
	"/:id",
	verifyJWT,
	checkRole([Role.ADMIN]),
	upload.single("image"),
	menuItemController.updateMenuItem,
);

// PATCH /menu-items/:id/availability
menuItemRegistry.registerPath({
	method: "patch",
	path: "/menu-items/{id}/availability",
	summary: "Toggle menu item availability (Admin only)",
	tags: ["MenuItem"],
	security: bearerAuth,
	parameters: idParam,
	request: {
		body: {
			content: {
				"application/json": { schema: ToggleAvailabilitySchema },
			},
		},
	},
	responses: createApiResponse(
		MenuItemResponseSchema,
		"Availability updated",
		StatusCodes.OK,
	),
});
menuItemRouter.patch(
	"/:id/availability",
	verifyJWT,
	checkRole([Role.ADMIN]),
	validateRequest(ToggleAvailabilitySchema),
	menuItemController.toggleAvailability,
);

// DELETE /menu-items/:id
menuItemRegistry.registerPath({
	method: "delete",
	path: "/menu-items/{id}",
	summary: "Delete a menu item (Admin only) — blocked if in active orders",
	tags: ["MenuItem"],
	security: bearerAuth,
	parameters: idParam,
	responses: createApiResponse(
		MenuItemResponseSchema,
		"Menu item deleted",
		StatusCodes.OK,
	),
});
menuItemRouter.delete(
	"/:id",
	verifyJWT,
	checkRole([Role.ADMIN]),
	menuItemController.deleteMenuItem,
);