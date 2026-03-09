import type { Request, RequestHandler, Response } from "express";
import { handleServiceResponse } from "@/common/utils/serviceResponse";
import { CreateMenuItemSchema, UpdateMenuItemSchema } from "./menuItemModel";
import { menuItemService } from "./menuItemService";

class MenuItemController {
    public getAllMenuItems: RequestHandler = async (_req: Request, res: Response) => {
        const serviceResponse = await menuItemService.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public createMenuItem: RequestHandler = async (req: Request, res: Response) => {
        const data = CreateMenuItemSchema.parse(req.body);
        const serviceResponse = await menuItemService.create(data);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const menuItemController = new MenuItemController();