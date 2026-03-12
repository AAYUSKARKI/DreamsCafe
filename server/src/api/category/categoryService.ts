import { StatusCodes } from "http-status-codes";
import logger from "@/common/utils/logger";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import type { Category, CreateCategory, UpdateCategory } from "./categoryModel";
import { CategoryRepository } from "./categoryRepository";

export class CategoryService {
	private categoryRepository: CategoryRepository;

	constructor(
		categoryRepository: CategoryRepository = new CategoryRepository(),
	) {
		this.categoryRepository = categoryRepository;
	}

	async findAll(): Promise<ServiceResponse<Category[] | null>> {
		try {
			const categories = await this.categoryRepository.findAll();
			return ServiceResponse.success("Categories retrieved", categories);
		} catch (error) {
			logger.error("Error fetching categories:", error);
			return ServiceResponse.failure(
				"Error fetching categories",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async create(
		data: CreateCategory,
	): Promise<ServiceResponse<Category | null>> {
		try {
			const existingCategory = await this.categoryRepository.findByName(
				data.name,
			);
			if (existingCategory) {
				return ServiceResponse.failure(
					"Category with this name already exists",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const maxOrder = await this.categoryRepository.getMaxOrder();
			const finalData = { ...data, order: maxOrder + 1 };

			const category = await this.categoryRepository.create(finalData);
			return ServiceResponse.success(
				"Category created",
				category,
				StatusCodes.CREATED,
			);
		} catch (error) {
			logger.error("Error creating category:", error);
			return ServiceResponse.failure(
				"Error creating category",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async findById(id: string): Promise<ServiceResponse<Category | null>> {
		try {
			const category = await this.categoryRepository.findById(id);
			if (!category) {
				return ServiceResponse.failure(
					"Category not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}
			return ServiceResponse.success("Category retrieved", category);
		} catch (error) {
			logger.error(`Error fetching category with id ${id}:`, error);
			return ServiceResponse.failure(
				"Error fetching category",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async update(
		id: string,
		data: UpdateCategory,
	): Promise<ServiceResponse<Category | null>> {
		try {
			const existing = await this.categoryRepository.findById(id);
			if (!existing) {
				return ServiceResponse.failure(
					"Category not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			if (data.name && data.name !== existing.name) {
				const duplicate = await this.categoryRepository.findByName(data.name);

				if (duplicate && duplicate.id !== id) {
					return ServiceResponse.failure(
						"Category name already in use",
						null,
						StatusCodes.CONFLICT,
					);
				}
			}

			const updatedCategory = await this.categoryRepository.update(id, data);
			return ServiceResponse.success(
				"Category updated successfully",
				updatedCategory,
			);
		} catch (error) {
			logger.error(`Error updating category with id ${id}:`, error);
			return ServiceResponse.failure(
				"Error updating category",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async delete(id: string): Promise<ServiceResponse<Category | null>> {
		try {
			const existing = await this.categoryRepository.findById(id);
			if (!existing) {
				return ServiceResponse.failure(
					"Category not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			const deletedCategory = await this.categoryRepository.delete(id);
			return ServiceResponse.success(
				"Category deleted successfully",
				deletedCategory,
			);
		} catch (error) {
			logger.error(`Error deleting category with id ${id}:`, error);
			return ServiceResponse.failure(
				"Error deleting category",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async toggleActive(
		id: string,
		isActive: boolean,
	): Promise<ServiceResponse<Category | null>> {
		try {
			const category = await this.categoryRepository.toggleStatus(id, isActive);
			return ServiceResponse.success(
				`Category ${isActive ? "activated" : "deactivated"}`,
				category,
			);
		} catch (error) {
			return ServiceResponse.failure(
				"Failed to update status",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async reorder(
		data: { id: string; order: number }[],
	): Promise<ServiceResponse<Category[] | null>> {
		try {
			const ids = data.map((item) => item.id);

			// Optimized check: One query instead of N queries
			const existingCount = await this.categoryRepository.countByIds(ids);

			if (existingCount !== ids.length) {
				return ServiceResponse.failure(
					"One or more category IDs are invalid",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			const updatedCategories = await this.categoryRepository.reorder(data);

			return ServiceResponse.success(
				"Categories reordered successfully",
				updatedCategories,
			);
		} catch (error) {
			logger.error("Error reordering categories:", error);
			return ServiceResponse.failure(
				"Failed to update category order",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}
}

export const categoryService = new CategoryService();
