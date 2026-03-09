import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { verifyJWT } from "@/common/middleware/verifyJWT";
import { categoryController } from "./categoryController";
import { categorySchema, CreateCategorySchema } from "./categoryModel";

export const categoryRegistry = new OpenAPIRegistry();
export const categoryRouter: Router = Router();

categoryRegistry.register("Category", categorySchema);

categoryRegistry.registerPath({
    method: "get",
    path: "/categories",
    summary: "Get all categories",
    tags: ["Category"],
    responses: createApiResponse(categorySchema.array(), "Success", StatusCodes.OK),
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
    responses: createApiResponse(categorySchema, "Category created", StatusCodes.CREATED),
});
categoryRouter.post("/", verifyJWT, categoryController.createCategory);