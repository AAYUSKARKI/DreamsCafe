import type { Request, RequestHandler, Response } from "express";
import { handleServiceResponse } from "@/common/utils/serviceResponse";
import { CreateCategorySchema, UpdateCategorySchema } from "./categoryModel";
import { categoryService } from "./categoryService";

class CategoryController {
    public getAllCategories: RequestHandler = async (_req: Request, res: Response) => {
        const serviceResponse = await categoryService.findAll();
        return handleServiceResponse(serviceResponse, res);
    };

    public createCategory: RequestHandler = async (req: Request, res: Response) => {
        const data = CreateCategorySchema.parse(req.body);
        const serviceResponse = await categoryService.create(data);
        return handleServiceResponse(serviceResponse, res);
    };
}

export const categoryController = new CategoryController();