
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

// ─────────────────────────────────────────────
// REUSABLE SCHEMAS
// ─────────────────────────────────────────────

const uuidSchema = z.uuid();

const categoryNameSchema = z
  .string()
  .trim()
  .min(1, "Category name is required")
  .max(50, "Category name must be under 50 characters");

const displayOrderSchema = z
  .number()
  .int()
  .min(0, "Display order cannot be negative");

const booleanSchema = z.union([
  z.boolean(),
  z.enum(["true", "false"]).transform((value) => value === "true"),
]);

// ─────────────────────────────────────────────
// CATEGORY RESPONSE
// ─────────────────────────────────────────────

export const CategoryResponseSchema = z
  .object({
    id: uuidSchema,

    name: categoryNameSchema,

    description: z.string().nullable(),

    displayOrder: z.number().int(),

    isActive: z.boolean(),

    createdAt: z.coerce.date(),

    updatedAt: z.coerce.date(),
  })
  .openapi("Category");

// ─────────────────────────────────────────────
// CATEGORY WITH MENU ITEMS RESPONSE
// ─────────────────────────────────────────────

export const CategoryWithItemsResponseSchema =
  CategoryResponseSchema.extend({
    items: z.array(
      z.object({
        id: uuidSchema,
        name: z.string(),
        description: z.string().nullable(),
        price: z.string(),
        image: z.string().nullable(),
        isVeg: z.boolean(),
        isAvailable: z.boolean(),
        isActive: z.boolean(),
        displayOrder: z.number().int(),
        sku: z.string().nullable(),
        preparationTime: z.number().int().nullable(),
        categoryId: uuidSchema,
        createdAt: z.coerce.date(),
        updatedAt: z.coerce.date(),
      }),
    ),
  }).openapi("CategoryWithItems");

// ─────────────────────────────────────────────
// CATEGORY ID PARAM
// ─────────────────────────────────────────────

export const CategoryIdParamSchema = z
  .object({
    id: uuidSchema.openapi({
      description: "Unique category identifier",
      example: "550e8400-e29b-41d4-a716-446655440000",
    }),
  })
  .openapi("CategoryIdParam");

// ─────────────────────────────────────────────
// CREATE CATEGORY
// ─────────────────────────────────────────────

export const CreateCategorySchema = z
  .object({
    name: categoryNameSchema.openapi({
      example: "Hot Drinks",
    }),

    description: z
      .string()
      .trim()
      .max(500, "Description must be under 500 characters")
      .nullable()
      .optional()
      .openapi({
        example: "Freshly prepared hot beverages",
      }),

    displayOrder: displayOrderSchema
      .default(0)
      .openapi({
        example: 1,
      }),

    isActive: booleanSchema
      .default(true)
      .openapi({
        example: true,
      }),
  })
  .openapi("CreateCategory");

// ─────────────────────────────────────────────
// UPDATE CATEGORY
// ─────────────────────────────────────────────

export const UpdateCategorySchema = z
  .object({
    name: categoryNameSchema.optional(),

    description: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .optional(),

    displayOrder: displayOrderSchema.optional(),

    isActive: booleanSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  })
  .openapi("UpdateCategory");

// ─────────────────────────────────────────────
// TOGGLE CATEGORY STATUS
// ─────────────────────────────────────────────

export const ToggleCategorySchema = z
  .object({
    isActive: z.boolean().openapi({
      example: false,
    }),
  })
  .openapi("ToggleCategory");

// ─────────────────────────────────────────────
// REORDER CATEGORIES
// ─────────────────────────────────────────────

export const ReorderCategorySchema = z
  .array(
    z.object({
      id: uuidSchema.openapi({
        example: "550e8400-e29b-41d4-a716-446655440000",
      }),

      displayOrder: displayOrderSchema.openapi({
        example: 2,
      }),
    }),
  )
  .min(1, "At least one category is required")
  .refine(
    (items) => {
      const ids = items.map((item) => item.id);
      return new Set(ids).size === ids.length;
    },
    {
      message: "Duplicate category IDs are not allowed",
    },
  )
  .refine(
    (items) => {
      const orders = items.map((item) => item.displayOrder);
      return new Set(orders).size === orders.length;
    },
    {
      message: "Duplicate display orders are not allowed",
    },
  )
  .openapi("ReorderCategory");

// ─────────────────────────────────────────────
// CATEGORY QUERY FILTERS
// ─────────────────────────────────────────────

const queryBooleanSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const CategoryQuerySchema = z
  .object({
    search: z.string().trim().max(100).optional(),

    isActive: queryBooleanSchema.optional(),

    sortBy: z
      .enum(["name", "displayOrder", "createdAt"])
      .default("displayOrder"),

    sortOrder: z
      .enum(["asc", "desc"])
      .default("asc"),

    page: z.coerce.number().int().positive().default(1),

    limit: z.coerce.number().int().positive().max(100).default(20),
  })
  .openapi("CategoryQuery");

// ─────────────────────────────────────────────
// RESPONSE ALIASES
// ─────────────────────────────────────────────

export const CategoryListResponseSchema = z.array(
  CategoryResponseSchema,
);

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type Category = z.infer<
  typeof CategoryResponseSchema
>;

export type CategoryWithItems = z.infer<
  typeof CategoryWithItemsResponseSchema
>;

export type CreateCategory = z.infer<
  typeof CreateCategorySchema
>;

export type UpdateCategory = z.infer<
  typeof UpdateCategorySchema
>;

export type ToggleCategory = z.infer<
  typeof ToggleCategorySchema
>;

export type ReorderCategory = z.infer<
  typeof ReorderCategorySchema
>;

export type CategoryQuery = z.infer<
  typeof CategoryQuerySchema
>;

export type CategoryListResponse = z.infer<
  typeof CategoryListResponseSchema
>;
