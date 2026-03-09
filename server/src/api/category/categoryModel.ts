import { extendZodWithOpenApi } from "@asteasolutions/zod-to-openapi";
import { z } from "zod";

extendZodWithOpenApi(z);

export const categorySchema = z.object({
  id: z.string().openapi({
    description: "Unique identifier for the category",
    example: "550e8400-e29b-41d4-a716-446655440000",
  }),
  name: z.string().min(1).max(50).openapi({
    description: "Display name of the category",
    example: "Bakery",
  }),
  order: z.number().int().default(0).openapi({
    description: "Display priority for sorting in the UI (lower numbers first)",
    example: 1,
  }),
  createdAt: z.date().openapi({
    description: "Timestamp when the category was created",
  }),
  updatedAt: z.date().openapi({
    description: "Timestamp when the category was last updated",
  }),
});

// Schema for creating a new category
export const CreateCategorySchema = categorySchema.pick({
  name: true,
  order: true,
});

// Schema for updating an existing category
export const UpdateCategorySchema = CreateCategorySchema.partial();

// Standard response schema
export const CategoryResponseSchema = categorySchema;

// Types derived from schemas
export type Category = z.infer<typeof categorySchema>;
export type CreateCategory = z.infer<typeof CreateCategorySchema>;
export type UpdateCategory = z.infer<typeof UpdateCategorySchema>;