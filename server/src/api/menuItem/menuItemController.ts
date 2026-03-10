import type { Request, RequestHandler, Response } from "express";
import {
	handleServiceResponse,
	ServiceResponse,
} from "@/common/utils/serviceResponse";
import { CreateMenuItemSchema } from "./menuItemModel";
import { menuItemService } from "./menuItemService";

class MenuItemController {
	public getAllMenuItems: RequestHandler = async (
		_req: Request,
		res: Response,
	) => {
		const serviceResponse = await menuItemService.findAll();
		return handleServiceResponse(serviceResponse, res);
	};

	public createMenuItem: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		if (!req.user || req.user.role !== "ADMIN") {
			return handleServiceResponse(
				ServiceResponse.failure(
					"You do not have permission to perform this action",
					null,
					403,
				),
				res,
			);
		}
		const menuImage = req.file;
		if (!menuImage) {
			return handleServiceResponse(
				ServiceResponse.failure("Menu image is required", null, 400),
				res,
			);
		}
		const data = CreateMenuItemSchema.parse(req.body);
		const serviceResponse = await menuItemService.create(data, menuImage);
		return handleServiceResponse(serviceResponse, res);
	};
}

export const menuItemController = new MenuItemController();
