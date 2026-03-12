import type { Request, RequestHandler, Response } from "express";
import { handleServiceResponse } from "@/common/utils/serviceResponse";
import {
	CreateCategorySchema,
	ReorderCategorySchema,
	UpdateCategorySchema,
} from "./categoryModel";
import { categoryService } from "./categoryService";

class CategoryController {
	public getAllCategories: RequestHandler = async (
		_req: Request,
		res: Response,
	) => {
		const serviceResponse = await categoryService.findAll();
		return handleServiceResponse(serviceResponse, res);
	};

	public createCategory: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const data = CreateCategorySchema.parse(req.body);
		const serviceResponse = await categoryService.create(data);
		return handleServiceResponse(serviceResponse, res);
	};

	public getCategoryById: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const categoryId = req.params.id as string;
		const serviceResponse = await categoryService.findById(categoryId);
		return handleServiceResponse(serviceResponse, res);
	};

	public updateCategory: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const categoryId = req.params.id as string;
		const data = UpdateCategorySchema.parse(req.body);
		const serviceResponse = await categoryService.update(categoryId, data);
		return handleServiceResponse(serviceResponse, res);
	};

	public deleteCategory: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const categoryId = req.params.id as string;
		const serviceResponse = await categoryService.delete(categoryId);
		return handleServiceResponse(serviceResponse, res);
	};

	public reorderCategories: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const data = ReorderCategorySchema.parse(req.body);
		const serviceResponse = await categoryService.reorder(data);
		return handleServiceResponse(serviceResponse, res);
	};

	public toggleActive: RequestHandler = async (req: Request, res: Response) => {
		const { id } = req.params as { id: string };
		const { isActive } = req.body;
		const serviceResponse = await categoryService.toggleActive(id, isActive);
		return handleServiceResponse(serviceResponse, res);
	};
}

export const categoryController = new CategoryController();
