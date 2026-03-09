import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";

extendZodWithOpenApi(z);

export const menuItemSchema = z.object({
    id: z.string().openapi({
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
    price: z.union([z.string(), z.number()]).transform((val) => new Prisma.Decimal(val)).openapi({
        description: "Price of the item (stored as Decimal in DB)",
        example: 250.00,
    }),
    image: z.string().url().openapi({
        description: "URL to the item's image",
        example: "https://dreamscafe.com/images/americano.jpg",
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
        example: "category-uuid-123",
    }),
});

// Schema for creating a menu item
export const CreateMenuItemSchema = menuItemSchema.omit({
    id: true,
});

// Schema for updating a menu item (all fields optional)
export const UpdateMenuItemSchema = CreateMenuItemSchema.partial();

// Response schema (often identical to base schema, but keeps it consistent with your User pattern)
export const MenuItemResponseSchema = menuItemSchema;

// Types
export type MenuItem = z.infer<typeof menuItemSchema>;
export type CreateMenuItem = z.infer<typeof CreateMenuItemSchema>;
export type UpdateMenuItem = z.infer<typeof UpdateMenuItemSchema>;
export type MenuItemResponse = z.infer<typeof MenuItemResponseSchema>;