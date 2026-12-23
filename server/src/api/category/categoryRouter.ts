import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { verifyJWT } from "@/common/middleware/verifyJWT";
import { checkRole } from "@/common/middleware/verifyRole";
import { validateRequest } from "@/common/utils/httpHandler";
import { Role } from "@/generated/prisma/enums";
import { categoryController } from "./categoryController";
import {
	CategoryIdParamSchema,
	CategoryResponseSchema,
	CreateCategorySchema,
	ReorderCategorySchema,
	ToggleCategorySchema,
	UpdateCategorySchema,
} from "./categoryModel";

export const categoryRegistry = new OpenAPIRegistry();
export const categoryRouter: Router = Router();

categoryRegistry.register("Category", CategoryResponseSchema);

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
// STATIC ROUTES  (must come before /:id)
// ─────────────────────────────────────────────

// GET /categories/all — admin: includes inactive
categoryRegistry.registerPath({
	method: "get",
	path: "/categories/all",
	summary: "Get all categories including inactive ones (Admin only)",
	tags: ["Category"],
	security: bearerAuth,
	responses: createApiResponse(
		CategoryResponseSchema.array(),
		"Success",
		StatusCodes.OK,
	),
});
categoryRouter.get(
	"/all",
	verifyJWT,
	checkRole([Role.ADMIN]),
	categoryController.getAllCategoriesAdmin,
);

// PATCH /categories/reorder — must be above /:id
categoryRegistry.registerPath({
	method: "patch",
	path: "/categories/reorder",
	summary: "Bulk reorder categories (Admin only)",
	tags: ["Category"],
	security: bearerAuth,
	request: {
		body: {
			content: { "application/json": { schema: ReorderCategorySchema } },
		},
	},
	responses: createApiResponse(
		CategoryResponseSchema.array(),
		"Categories reordered",
		StatusCodes.OK,
	),
});
categoryRouter.patch(
	"/reorder",
	verifyJWT,
	checkRole([Role.ADMIN]),
	validateRequest(ReorderCategorySchema),
	categoryController.reorderCategories,
);

// ─────────────────────────────────────────────
// PUBLIC ROUTES
// ─────────────────────────────────────────────

// GET /categories
categoryRegistry.registerPath({
	method: "get",
	path: "/categories",
	summary: "Get all active categories (public)",
	tags: ["Category"],
	responses: createApiResponse(
		CategoryResponseSchema.array(),
		"Success",
		StatusCodes.OK,
	),
});
categoryRouter.get("/", categoryController.getAllCategories);

// GET /categories/:id
categoryRegistry.registerPath({
	method: "get",
	path: "/categories/{id}",
	summary: "Get a category by ID",
	tags: ["Category"],
	parameters: idParam,
	responses: createApiResponse(CategoryResponseSchema, "Success", StatusCodes.OK),
});
categoryRouter.get("/:id", categoryController.getCategoryById);

// ─────────────────────────────────────────────
// ADMIN ROUTES
// ─────────────────────────────────────────────

// POST /categories
categoryRegistry.registerPath({
	method: "post",
	path: "/categories",
	summary: "Create a new category (Admin only)",
	tags: ["Category"],
	security: bearerAuth,
	request: {
		body: {
			content: { "application/json": { schema: CreateCategorySchema } },
		},
	},
	responses: createApiResponse(
		CategoryResponseSchema,
		"Category created",
		StatusCodes.CREATED,
	),
});
categoryRouter.post(
	"/",
	verifyJWT,
	checkRole([Role.ADMIN]),
	validateRequest(CreateCategorySchema),
	categoryController.createCategory,
);

// PATCH /categories/:id
categoryRegistry.registerPath({
	method: "patch",
	path: "/categories/{id}",
	summary: "Update a category (Admin only)",
	tags: ["Category"],
	security: bearerAuth,
	parameters: idParam,
	request: {
		body: {
			content: { "application/json": { schema: UpdateCategorySchema } },
		},
	},
	responses: createApiResponse(
		CategoryResponseSchema,
		"Category updated",
		StatusCodes.OK,
	),
});
categoryRouter.patch(
	"/:id",
	verifyJWT,
	checkRole([Role.ADMIN]),
	validateRequest(UpdateCategorySchema),
	categoryController.updateCategory,
);

// PATCH /categories/:id/status
categoryRegistry.registerPath({
	method: "patch",
	path: "/categories/{id}/status",
	summary: "Toggle category visibility (Admin only)",
	tags: ["Category"],
	security: bearerAuth,
	parameters: idParam,
	request: {
		body: {
			content: { "application/json": { schema: ToggleCategorySchema } },
		},
	},
	responses: createApiResponse(
		CategoryResponseSchema,
		"Status updated",
		StatusCodes.OK,
	),
});
categoryRouter.patch(
	"/:id/status",
	verifyJWT,
	checkRole([Role.ADMIN]),
	validateRequest(ToggleCategorySchema),
	categoryController.toggleActive,
);

// DELETE /categories/:id
categoryRegistry.registerPath({
	method: "delete",
	path: "/categories/{id}",
	summary: "Delete a category (Admin only) — blocked if it has menu items",
	tags: ["Category"],
	security: bearerAuth,
	parameters: idParam,
	responses: createApiResponse(
		CategoryResponseSchema,
		"Category deleted",
		StatusCodes.OK,
	),
});
categoryRouter.delete(
	"/:id",
	verifyJWT,
	checkRole([Role.ADMIN]),
	categoryController.deleteCategory,
);
