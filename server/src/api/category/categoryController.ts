import type { Request, RequestHandler, Response } from "express";
import { handleServiceResponse } from "@/common/utils/serviceResponse";
import {
	CreateCategorySchema,
	ReorderCategorySchema,
	ToggleCategorySchema,
	UpdateCategorySchema,
} from "./categoryModel";
import { categoryService } from "./categoryService";

class CategoryController {
	// GET /categories — public, only active
	public getAllCategories: RequestHandler = async (
		_req: Request,
		res: Response,
	) => {
		const serviceResponse = await categoryService.findAll();
		return handleServiceResponse(serviceResponse, res);
	};

	// GET /categories/all — admin, includes inactive
	public getAllCategoriesAdmin: RequestHandler = async (
		_req: Request,
		res: Response,
	) => {
		const serviceResponse = await categoryService.findAllAdmin();
		return handleServiceResponse(serviceResponse, res);
	};

	// GET /categories/:id
	public getCategoryById: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const serviceResponse = await categoryService.findById(
			req.params.id as string,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// POST /categories
	public createCategory: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const data = CreateCategorySchema.parse(req.body);
		const serviceResponse = await categoryService.create(data);
		return handleServiceResponse(serviceResponse, res);
	};

	// PATCH /categories/:id
	public updateCategory: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const data = UpdateCategorySchema.parse(req.body);
		const serviceResponse = await categoryService.update(
			req.params.id as string,
			data,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// DELETE /categories/:id
	public deleteCategory: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const serviceResponse = await categoryService.delete(
			req.params.id as string,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// PATCH /categories/:id/status
	public toggleActive: RequestHandler = async (req: Request, res: Response) => {
		const { isActive } = ToggleCategorySchema.parse(req.body);
		const serviceResponse = await categoryService.toggleActive(
			req.params.id as string,
			isActive,
		);
		return handleServiceResponse(serviceResponse, res);
	};

	// PATCH /categories/reorder  ← must be registered BEFORE /:id
	public reorderCategories: RequestHandler = async (
		req: Request,
		res: Response,
	) => {
		const data = ReorderCategorySchema.parse(req.body);
		const serviceResponse = await categoryService.reorder(data);
		return handleServiceResponse(serviceResponse, res);
	};
}

export const categoryController = new CategoryController();
