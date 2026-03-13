import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// ─────────────────────────────────────────────
// BASE SCHEMA
// ─────────────────────────────────────────────

export const categorySchema = z
	.object({
		id: z.string().uuid().openapi({
			description: "Unique identifier for the category",
			example: "550e8400-e29b-41d4-a716-446655440000",
		}),
		name: z.string().min(1).max(50).openapi({
			description: "Display name of the category",
			example: "Bakery",
		}),
		order: z.number().int().default(0).openapi({
			description: "Display priority (lower = shown first)",
			example: 1,
		}),
		isActive: z.boolean().default(true).openapi({
			description: "Whether the category is visible to customers",
			example: true,
		}),
		createdAt: z.date().openapi({
			description: "Timestamp when the category was created",
			type: "string",
			format: "date-time",
		}),
		updatedAt: z.date().openapi({
			description: "Timestamp when the category was last updated",
			type: "string",
			format: "date-time",
		}),
	})
	.openapi("Category");

// ─────────────────────────────────────────────
// PARAM SCHEMAS
// ─────────────────────────────────────────────

export const CategoryIdParamSchema = z
	.object({
		id: z.string().uuid().openapi({
			description: "Category UUID",
			example: "550e8400-e29b-41d4-a716-446655440000",
		}),
	})
	.openapi("CategoryIdParam");

// ─────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────

export const CreateCategorySchema = z
	.object({
		name: z
			.string()
			.min(1, "Name is required")
			.max(50, "Name must be under 50 characters")
			.openapi({ example: "Hot Drinks" }),
	})
	.openapi("CreateCategory");

// ─────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────

export const UpdateCategorySchema = z
	.object({
		name: z
			.string()
			.min(1)
			.max(50)
			.optional()
			.openapi({ example: "Cold Drinks" }),
	})
	.refine((data) => Object.keys(data).length > 0, {
		message: "At least one field must be provided",
	})
	.openapi("UpdateCategory");

// ─────────────────────────────────────────────
// TOGGLE ACTIVE
// ─────────────────────────────────────────────

export const ToggleCategorySchema = z
	.object({
		isActive: z.boolean().openapi({ example: false }),
	})
	.openapi("ToggleCategory");

// ─────────────────────────────────────────────
// REORDER
// ─────────────────────────────────────────────

export const ReorderCategorySchema = z
	.array(
		z.object({
			id: z
				.string()
				.uuid("Invalid category ID")
				.openapi({ example: "550e8400-e29b-41d4-a716-446655440000" }),
			order: z
				.number()
				.int()
				.min(0, "Order must be non-negative")
				.openapi({ example: 2 }),
		}),
	)
	.min(1, "Must provide at least one category to reorder")
	.refine(
		(items) => {
			const ids = items.map((i) => i.id);
			return new Set(ids).size === ids.length;
		},
		{ message: "Duplicate category IDs are not allowed" },
	)
	.openapi("ReorderCategory");

// ─────────────────────────────────────────────
// RESPONSE
// ─────────────────────────────────────────────

export const CategoryResponseSchema = categorySchema;

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type Category = z.infer<typeof categorySchema>;
export type CreateCategory = z.infer<typeof CreateCategorySchema>;
export type UpdateCategory = z.infer<typeof UpdateCategorySchema>;
export type ReorderCategory = z.infer<typeof ReorderCategorySchema>;
