
import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";

extendZodWithOpenApi(z);

// ─────────────────────────────────────────────
// REUSABLE FIELD SCHEMAS
// ─────────────────────────────────────────────

const uuidSchema = z.uuid();

export const MenuItemIdParamSchema = z.object({
  id: uuidSchema,
});

const nameSchema = z
  .string()
  .trim()
  .min(1, "Name is required")
  .max(100, "Name must be under 100 characters");

const descriptionSchema = z
  .string()
  .max(500, "Description must be under 500 characters")
  .nullable();

const imageSchema = z
  .string()
  .url("Image must be a valid URL")
  .nullable();

const booleanSchema = z.union([
  z.boolean(),
  z.enum(["true", "false"]).transform((value) => value === "true"),
]);

const positiveIntegerSchema = z
  .number()
  .int()
  .positive("Must be a positive integer");

const displayOrderSchema = z
  .number()
  .int()
  .min(0, "Display order cannot be negative");

// Accept numeric strings or numbers and convert to Prisma.Decimal.
const priceSchema = z
  .union([z.string(), z.number()])
  .refine(
    (value) => {
      const number = Number(value);
      return Number.isFinite(number) && number > 0;
    },
    { message: "Price must be a positive number" },
  )
  .transform((value) => new Prisma.Decimal(value));

// Prisma Decimal is serialized as a string in JSON responses.
const responsePriceSchema = z.string();

// ─────────────────────────────────────────────
// MENU ITEM VARIANT
// ─────────────────────────────────────────────

export const MenuItemVariantResponseSchema = z
  .object({
    id: uuidSchema,
    menuItemId: uuidSchema,
    name: nameSchema,
    price: responsePriceSchema,
    isAvailable: z.boolean(),
    displayOrder: z.number().int(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
  })
  .openapi("MenuItemVariant");

export const CreateMenuItemVariantSchema = z
  .object({
    name: nameSchema.openapi({
      example: "Chocolate",
    }),
    price: priceSchema.openapi({
      example: 250,
      description: "Variant price",
    }),
    isAvailable: booleanSchema.default(true),
    displayOrder: displayOrderSchema.default(0),
  })
  .openapi("CreateMenuItemVariant");

export const UpdateMenuItemVariantSchema = z
  .object({
    name: nameSchema.optional(),
    price: priceSchema.optional(),
    isAvailable: booleanSchema.optional(),
    displayOrder: displayOrderSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  })
  .openapi("UpdateMenuItemVariant");

// ─────────────────────────────────────────────
// MENU ITEM RESPONSE
// ─────────────────────────────────────────────

export const MenuItemResponseSchema = z
  .object({
    id: uuidSchema,

    name: nameSchema,
    description: z.string().nullable(),

    price: responsePriceSchema,

    image: z.string().nullable(),

    isVeg: z.boolean(),
    isAvailable: z.boolean(),
    isActive: z.boolean(),

    displayOrder: z.number().int(),

    sku: z.string().nullable(),
    preparationTime: z.number().int().nullable(),

    categoryId: uuidSchema,

    variants: z.array(MenuItemVariantResponseSchema),

    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
  })
  .openapi("MenuItem");

// ─────────────────────────────────────────────
// CREATE MENU ITEM
// ─────────────────────────────────────────────

const variantsSchema = z
  .preprocess(
    // multipart/form-data delivers the array as a JSON string
    (value) => {
      if (typeof value !== "string") return value;
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    },
    z
      .array(CreateMenuItemVariantSchema.extend({ id: uuidSchema.optional() }))
      .refine(
        (list) => new Set(list.map((v) => v.name.toLowerCase())).size === list.length,
        { message: "Variant names must be unique" },
      ),
  )
  .openapi({ type: "array", items: { type: "object" } });


export const CreateMenuItemSchema = z
  .object({
    name: nameSchema.openapi({
      example: "Iced Americano",
    }),

    description: descriptionSchema
      .optional()
      .openapi({
        example: "Double shot espresso over ice",
      }),

    price: priceSchema.openapi({
      example: 250,
      description: "Base menu item price",
    }),

    image: imageSchema.optional().openapi({
      example:
        "https://res.cloudinary.com/demo/image/upload/americano.jpg",
    }),

    isVeg: booleanSchema.default(false),

    isAvailable: booleanSchema.default(true),

    isActive: booleanSchema.default(true),

    displayOrder: displayOrderSchema.default(0),

    sku: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .nullable()
      .optional()
      .openapi({
        example: "DRINK-001",
      }),

    preparationTime: positiveIntegerSchema
      .nullable()
      .optional()
      .openapi({
        example: 10,
        description: "Preparation time in minutes",
      }),

    categoryId: uuidSchema.openapi({
      example: "7f3e2a1b-4c5d-6e7f-8a9b-0c1d2e3f4a5b",
    }),
    variants: variantsSchema.optional()
  })
  .openapi("CreateMenuItem");

// ─────────────────────────────────────────────
// UPDATE MENU ITEM
// ─────────────────────────────────────────────

export const UpdateMenuItemSchema = z
  .object({
    name: nameSchema.optional(),

    description: descriptionSchema.optional(),

    price: priceSchema.optional(),

    image: imageSchema.optional(),

    isVeg: booleanSchema.optional(),

    isAvailable: booleanSchema.optional(),

    isActive: booleanSchema.optional(),

    displayOrder: displayOrderSchema.optional(),

    sku: z
      .string()
      .trim()
      .min(1)
      .max(50)
      .nullable()
      .optional(),

    preparationTime: positiveIntegerSchema
      .nullable()
      .optional(),

    categoryId: uuidSchema.optional(),
    variants: variantsSchema.optional()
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
    isAvailable: z.boolean(),
  })
  .openapi("ToggleAvailability");

// ─────────────────────────────────────────────
// TOGGLE ACTIVE STATUS
// ─────────────────────────────────────────────

export const ToggleActiveSchema = z
  .object({
    isActive: z.boolean(),
  })
  .openapi("ToggleActive");

// ─────────────────────────────────────────────
// MENU ITEM QUERY FILTERS
// ─────────────────────────────────────────────

const queryBooleanSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true");

export const MenuItemQuerySchema = z
  .object({
    categoryId: uuidSchema.optional(),

    isVeg: queryBooleanSchema.optional(),

    isAvailable: queryBooleanSchema.optional(),

    isActive: queryBooleanSchema.optional(),

    search: z.string().trim().max(100).optional(),

    sortBy: z
      .enum([
        "name",
        "price",
        "createdAt",
        "displayOrder",
      ])
      .default("displayOrder"),

    sortOrder: z
      .enum(["asc", "desc"])
      .default("asc"),

    page: z.coerce.number().int().positive().default(1),

    limit: z.coerce.number().int().positive().max(100).default(10),
  })
  .openapi("MenuItemQuery");

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

export type MenuItemResponse = z.infer<
  typeof MenuItemResponseSchema
>;

export type CreateMenuItem = z.infer<
  typeof CreateMenuItemSchema
>;

export type UpdateMenuItem = z.infer<
  typeof UpdateMenuItemSchema
>;

export type MenuItemQuery = z.infer<
  typeof MenuItemQuerySchema
>;

export type CreateMenuItemVariant = z.infer<
  typeof CreateMenuItemVariantSchema
>;

export type UpdateMenuItemVariant = z.infer<
  typeof UpdateMenuItemVariantSchema
>;

export type MenuItemVariantResponse = z.infer<
  typeof MenuItemVariantResponseSchema
>;
