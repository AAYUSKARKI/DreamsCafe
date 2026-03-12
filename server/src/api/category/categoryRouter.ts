import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { verifyJWT } from "@/common/middleware/verifyJWT";
import { categoryController } from "./categoryController";
import {
	CategoryIdParamSchema,
	CreateCategorySchema,
	categorySchema,
	ReorderCategorySchema,
	ToggleCategorySchema,
	UpdateCategorySchema,
} from "./categoryModel";

export const categoryRegistry = new OpenAPIRegistry();
export const categoryRouter: Router = Router();

categoryRegistry.register("Category", categorySchema);

categoryRegistry.registerPath({
	method: "get",
	path: "/categories",
	summary: "Get all categories",
	tags: ["Category"],
	responses: createApiResponse(
		categorySchema.array(),
		"Success",
		StatusCodes.OK,
	),
});
categoryRouter.get("/", categoryController.getAllCategories);

categoryRegistry.registerPath({
	method: "post",
	path: "/categories",
	summary: "Create a new category",
	tags: ["Category"],
	security: [{ bearerAuth: [] }],
	request: {
		body: {
			content: { "application/json": { schema: CreateCategorySchema } },
		},
	},
	responses: createApiResponse(
		categorySchema,
		"Category created",
		StatusCodes.CREATED,
	),
});
categoryRouter.post("/", verifyJWT, categoryController.createCategory);

// GET /categories/:id
categoryRegistry.registerPath({
	method: "get",
	path: "/categories/{id}",
	summary: "Get a category by ID",
	tags: ["Category"],
	request: {
		params: CategoryIdParamSchema,
	},
	responses: createApiResponse(categorySchema, "Success", StatusCodes.OK),
});
categoryRouter.get("/:id", categoryController.getCategoryById);

// PATCH /categories/:id
categoryRegistry.registerPath({
	method: "patch",
	path: "/categories/{id}",
	summary: "Update an existing category",
	tags: ["Category"],
	security: [{ bearerAuth: [] }],
	request: {
		params: CategoryIdParamSchema,
		body: {
			content: { "application/json": { schema: UpdateCategorySchema } },
		},
	},
	responses: createApiResponse(
		categorySchema,
		"Category updated",
		StatusCodes.OK,
	),
});
categoryRouter.patch("/:id", verifyJWT, categoryController.updateCategory);

// DELETE /categories/:id
categoryRegistry.registerPath({
	method: "delete",
	path: "/categories/{id}",
	summary: "Delete a category",
	tags: ["Category"],
	security: [{ bearerAuth: [] }],
	request: {
		params: CategoryIdParamSchema,
	},
	responses: createApiResponse(
		categorySchema,
		"Category deleted",
		StatusCodes.OK,
	),
});
categoryRouter.delete("/:id", verifyJWT, categoryController.deleteCategory);

categoryRegistry.registerPath({
	method: "patch",
	path: "/categories/{id}/status",
	summary: "Toggle category visibility",
	tags: ["Category"],
	security: [{ bearerAuth: [] }],
	request: {
		params: CategoryIdParamSchema,
		body: {
			content: { "application/json": { schema: ToggleCategorySchema } },
		},
	},
	responses: createApiResponse(
		categorySchema,
		"Status updated",
		StatusCodes.OK,
	),
});

categoryRouter.patch("/:id/status", verifyJWT, categoryController.toggleActive);

categoryRegistry.registerPath({
	method: "patch",
	path: "/categories/reorder",
	summary: "Bulk reorder categories",
	tags: ["Category"],
	security: [{ bearerAuth: [] }],
	request: {
		body: {
			content: {
				"application/json": {
					schema: ReorderCategorySchema,
				},
			},
		},
	},
	responses: createApiResponse(
		categorySchema.array(), // Changed from z.null()
		"Order updated and fresh list returned",
		StatusCodes.OK,
	),
});

categoryRouter.patch(
	"/reorder",
	verifyJWT,
	categoryController.reorderCategories,
);
