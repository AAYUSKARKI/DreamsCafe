import type { Request, RequestHandler, Response } from "express";
import { handleServiceResponse } from "@/common/utils/serviceResponse";
import {
	CreateMenuItemSchema,
	MenuItemIdParamSchema,
	MenuItemQuerySchema,
	ToggleAvailabilitySchema,
	UpdateMenuItemSchema,
} from "./menuItemModel";
import { menuItemService } from "./menuItemService";

class MenuItemController {
	// GET /menu-items — public, supports filters
	public getAllMenuItems: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const query = MenuItemQuerySchema.parse(req.query);
		const serviceResponse = await menuItemService.findAll(query);
		return handleServiceResponse(serviceResponse, res);
	};

	// GET /menu-items/:id — public
	public getMenuItemById: RequestHandler = async (req, res) => {
		const { id } = MenuItemIdParamSchema.parse(req.params);

		const serviceResponse = await menuItemService.findById(id);

		return handleServiceResponse(serviceResponse, res);
	};

	// GET /menu-items/category/:categoryId — public
	public getByCategory: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const serviceResponse = await menuItemService.findByCategory(
			req.params.categoryId as string,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// POST /menu-items — admin only, multipart/form-data
	public createMenuItem: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const menuImage = req.file;
		if (!menuImage) {
			return res.status(400).json({ message: "Menu image is required" });
		}
		const data = CreateMenuItemSchema.parse(req.body);
		const serviceResponse = await menuItemService.create(data, menuImage);
		return handleServiceResponse(serviceResponse, res);
	};

	// PATCH /menu-items/:id — admin only, optional image re-upload
	public updateMenuItem: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const data = UpdateMenuItemSchema.parse(req.body);
		const serviceResponse = await menuItemService.update(
			req.params.id as string,
			data,
			req.file,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// PATCH /menu-items/:id/availability — admin only
	public toggleAvailability: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const { isAvailable } = ToggleAvailabilitySchema.parse(req.body);
		const serviceResponse = await menuItemService.toggleAvailability(
			req.params.id as string,
			isAvailable,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// DELETE /menu-items/:id — admin only
	public deleteMenuItem: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const serviceResponse = await menuItemService.delete(
			req.params.id as string,
		);
		return handleServiceResponse(serviceResponse, res);
	};
}

export const menuItemController = new MenuItemController();
