import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";

extendZodWithOpenApi(z);

// ─────────────────────────────────────────────
// BASE SCHEMA
// ─────────────────────────────────────────────

export const menuItemSchema = z
	.object({
		id: z.string().uuid().openapi({
			description: "Unique identifier for the menu item",
			example: "880e8400-e29b-41d4-a716-446655440000",
		}),
		name: z.string().min(1).max(100).openapi({
			description: "Name of the dish or drink",
			example: "Iced Americano",
		}),
		description: z.string().nullable().openapi({
			description: "Detailed description of the item",
			example: "Double shot espresso over ice with chilled water",
		}),
		price: z
			.union([z.string(), z.number()])
			.transform((val) => new Prisma.Decimal(val))
			.openapi({
				description: "Price of the item (stored as Decimal)",
				example: 250.0,
			}),
		image: z.string().url().openapi({
			description: "URL to the item's image",
			example: "https://res.cloudinary.com/demo/image/upload/americano.jpg",
		}),
		isVeg: z.boolean().default(false).openapi({
			description: "Whether the item is vegetarian",
			example: true,
		}),
		isAvailable: z.boolean().default(true).openapi({
			description: "Whether the item is currently in stock",
			example: true,
		}),
		categoryId: z.string().uuid().openapi({
			description: "The ID of the category this item belongs to",
			example: "7f3e2a1b-4c5d-6e7f-8a9b-0c1d2e3f4a5b",
		}),
	})
	.openapi("MenuItem");

// ─────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────

export const CreateMenuItemSchema = z
	.object({
		name: z
			.string()
			.min(1, "Name is required")
			.max(100, "Name must be under 100 characters")
			.openapi({ example: "Iced Americano" }),
		description: z
			.string()
			.max(500, "Description must be under 500 characters")
			.optional()
			.nullable()
			.openapi({ example: "Double shot espresso over ice" }),
		price: z
			.union([z.string(), z.number()])
			.refine(
				(val) => {
					const n = Number(val);
					return !isNaN(n) && n > 0;
				},
				{ message: "Price must be a positive number" },
			)
			.transform((val) => new Prisma.Decimal(val))
			.openapi({ example: 250 }),
		isVeg: z
			.union([z.boolean(), z.string().transform((v) => v === "true")])
			.default(false)
			.openapi({ example: false }),
		isAvailable: z
			.union([z.boolean(), z.string().transform((v) => v === "true")])
			.default(true)
			.openapi({ example: true }),
		categoryId: z
			.string()
			.uuid("Invalid category ID")
			.openapi({ example: "7f3e2a1b-4c5d-6e7f-8a9b-0c1d2e3f4a5b" }),
	})
	.openapi("CreateMenuItem");

// ─────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────

export const UpdateMenuItemSchema = z
	.object({
		name: z
			.string()
			.min(1)
			.max(100)
			.optional()
			.openapi({ example: "Hot Americano" }),
		description: z
			.string()
			.max(500)
			.nullable()
			.optional()
			.openapi({ example: "Updated description" }),
		price: z
			.union([z.string(), z.number()])
			.refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
				message: "Price must be a positive number",
			})
			.transform((val) => new Prisma.Decimal(val))
			.optional()
			.openapi({ example: 275 }),
		isVeg: z
			.union([z.boolean(), z.string().transform((v) => v === "true")])
			.optional()
			.openapi({ example: false }),
		isAvailable: z
			.union([z.boolean(), z.string().transform((v) => v === "true")])
			.optional()
			.openapi({ example: false }),
		categoryId: z
			.string()
			.uuid("Invalid category ID")
			.optional()
			.openapi({ example: "7f3e2a1b-4c5d-6e7f-8a9b-0c1d2e3f4a5b" }),
	})
	.refine((data) => Object.keys(data).length > 0, {
		message: "At least one field must be provided for update",
	})
	.openapi("UpdateMenuItem");

// ─────────────────────────────────────────────
// TOGGLE AVAILABILITY
// ─────────────────────────────────────────────

export const ToggleAvailabilitySchema = z
	.object({
		isAvailable: z.boolean().openapi({ example: false }),
	})
	.openapi("ToggleAvailability");

// ─────────────────────────────────────────────
// QUERY FILTERS
// ─────────────────────────────────────────────

export const MenuItemQuerySchema = z
	.object({
		categoryId: z.string().uuid().optional().openapi({ example: "uuid-here" }),
		isVeg: z
			.string()
			.optional()
			.transform((v) => (v === undefined ? undefined : v === "true"))
			.openapi({ example: "true" }),
		isAvailable: z
			.string()
			.optional()
			.transform((v) => (v === undefined ? undefined : v === "true"))
			.openapi({ example: "true" }),
		search: z
			.string()
			.max(100)
			.optional()
			.openapi({ example: "americano" }),
		sortBy: z
			.enum(["name", "price", "createdAt"])
			.optional()
			.default("name")
			.openapi({ example: "price" }),
		sortOrder: z
			.enum(["asc", "desc"])
			.optional()
			.default("asc")
			.openapi({ example: "asc" }),
	})
	.openapi("MenuItemQuery");

// ─────────────────────────────────────────────
// RESPONSE
// ─────────────────────────────────────────────

export const MenuItemResponseSchema = menuItemSchema;

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type MenuItem = z.infer<typeof menuItemSchema>;
export type CreateMenuItem = z.infer<typeof CreateMenuItemSchema>;
export type UpdateMenuItem = z.infer<typeof UpdateMenuItemSchema>;
export type MenuItemQuery = z.infer<typeof MenuItemQuerySchema>;
export type MenuItemResponse = z.infer<typeof MenuItemResponseSchema>;