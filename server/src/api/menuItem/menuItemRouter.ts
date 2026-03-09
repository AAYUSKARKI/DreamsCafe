import { OpenAPIRegistry } from "@asteasolutions/zod-to-openapi";
import { Router } from "express";
import { StatusCodes } from "http-status-codes";
import { createApiResponse } from "@/api-docs/openAPIResponseBuilders";
import { verifyJWT } from "@/common/middleware/verifyJWT";
import { menuItemController } from "./menuItemController";
import { CreateMenuItemSchema, MenuItemResponseSchema } from "./menuItemModel";

export const menuItemRegistry = new OpenAPIRegistry();
export const menuItemRouter: Router = Router();

menuItemRegistry.register("MenuItem", MenuItemResponseSchema);

menuItemRegistry.registerPath({
    method: "get",
    path: "/menu-items",
    summary: "Get all menu items",
    tags: ["MenuItem"],
    responses: createApiResponse(MenuItemResponseSchema.array(), "Success", StatusCodes.OK),
});
menuItemRouter.get("/", menuItemController.getAllMenuItems);

menuItemRegistry.registerPath({
    method: "post",
    path: "/menu-items",
    summary: "Create a menu item",
    tags: ["MenuItem"],
    security: [{ bearerAuth: [] }],
    request: {
        body: {
            content: { "application/json": { schema: CreateMenuItemSchema } },
        },
    },
    responses: createApiResponse(MenuItemResponseSchema, "Created", StatusCodes.CREATED),
});
menuItemRouter.post("/", verifyJWT, menuItemController.createMenuItem);