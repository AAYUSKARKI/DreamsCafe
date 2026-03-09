import { StatusCodes } from "http-status-codes";
import logger from "@/common/utils/logger";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import type { Category, CreateCategory, UpdateCategory } from "./categoryModel";
import { CategoryRepository } from "./categoryRepository";

export class CategoryService {
    private categoryRepository: CategoryRepository;

    constructor(categoryRepository: CategoryRepository = new CategoryRepository()) {
        this.categoryRepository = categoryRepository;
    }

    async findAll(): Promise<ServiceResponse<Category[] | null>> {
        try {
            const categories = await this.categoryRepository.findAll();
            return ServiceResponse.success("Categories retrieved", categories);
        } catch (error) {
            logger.error("Error fetching categories:", error);
            return ServiceResponse.failure("Error fetching categories", null, StatusCodes.INTERNAL_SERVER_ERROR);
        }
    }

    async create(data: CreateCategory): Promise<ServiceResponse<Category | null>> {
        try {
            const category = await this.categoryRepository.create(data);
            return ServiceResponse.success("Category created", category, StatusCodes.CREATED);
        } catch (error) {
            logger.error("Error creating category:", error);
            return ServiceResponse.failure("Error creating category", null, StatusCodes.INTERNAL_SERVER_ERROR);
        }
    }
}

export const categoryService = new CategoryService();