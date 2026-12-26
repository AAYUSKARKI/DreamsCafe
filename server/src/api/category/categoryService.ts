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

	// ─────────────────────────────────────────────
	// READ
	// ─────────────────────────────────────────────

	async findAll(): Promise<ServiceResponse<Category[] | null>> {
		try {
			const categories = await this.categoryRepository.findAll();
			return ServiceResponse.success(
				"Categories retrieved",
				categories,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error fetching categories:", error);
			return ServiceResponse.failure(
				"Error fetching categories",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// Admin sees all including inactive
	async findAllAdmin(): Promise<ServiceResponse<Category[] | null>> {
		try {
			const categories = await this.categoryRepository.findAllAdmin();
			return ServiceResponse.success(
				"Categories retrieved",
				categories,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error fetching all categories:", error);
			return ServiceResponse.failure(
				"Error fetching categories",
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
			return ServiceResponse.success(
				"Category retrieved",
				category,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error(`Error fetching category ${id}:`, error);
			return ServiceResponse.failure(
				"Error fetching category",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// CREATE
	// ─────────────────────────────────────────────

	async create(
		data: CreateCategory,
	): Promise<ServiceResponse<Category | null>> {
		try {
			const existing = await this.categoryRepository.findByName(data.name);
			if (existing) {
				return ServiceResponse.failure(
					"A category with this name already exists",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const maxOrder = await this.categoryRepository.getMaxOrder();

			const category = await this.categoryRepository.create({
				...data,
				displayOrder: maxOrder + 1,
			});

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

	// ─────────────────────────────────────────────
	// UPDATE
	// ─────────────────────────────────────────────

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

			if (
				data.name &&
				data.name.toLowerCase() !== existing.name.toLowerCase()
			) {
				const duplicate = await this.categoryRepository.findByName(data.name);
				if (duplicate && duplicate.id !== id) {
					return ServiceResponse.failure(
						"Category name already in use",
						null,
						StatusCodes.CONFLICT,
					);
				}
			}

			const updated = await this.categoryRepository.update(id, data);
			return ServiceResponse.success(
				"Category updated",
				updated,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error(`Error updating category ${id}:`, error);
			return ServiceResponse.failure(
				"Error updating category",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// DELETE
	// ─────────────────────────────────────────────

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

			if (!existing.isActive) {
				return ServiceResponse.failure(
					"Category is already inactive",
					null,
					StatusCodes.CONFLICT,
				);
			}

			// Guard: block deletion if any menu items belong to this category
			const hasItems = await this.categoryRepository.hasMenuItems(id);
			if (hasItems) {
				return ServiceResponse.failure(
					"Cannot delete a category that still has menu items. Reassign or delete them first.",
					null,
					StatusCodes.CONFLICT,
				);
			}

			const deleted = await this.categoryRepository.delete(id);
			return ServiceResponse.success(
				"Category deleted",
				deleted,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error(`Error deleting category ${id}:`, error);
			return ServiceResponse.failure(
				"Error deleting category",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// TOGGLE ACTIVE
	// ─────────────────────────────────────────────

	async toggleActive(
		id: string,
		isActive: boolean,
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

			if (existing.isActive === isActive) {
				return ServiceResponse.failure(
					`Category is already ${isActive ? "active" : "inactive"}`,
					null,
					StatusCodes.CONFLICT,
				);
			}

			const updated = await this.categoryRepository.toggleStatus(id, isActive);
			return ServiceResponse.success(
				`Category ${isActive ? "activated" : "deactivated"}`,
				updated,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error(`Error toggling category ${id}:`, error);
			return ServiceResponse.failure(
				"Failed to update status",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// REORDER
	// ─────────────────────────────────────────────

	async reorder(
		data: { id: string; displayOrder: number }[],
	): Promise<ServiceResponse<Category[] | null>> {
		try {
			const ids = data.map((item) => item.id);
			const existingCount = await this.categoryRepository.countByIds(ids);

			if (existingCount !== ids.length) {
				return ServiceResponse.failure(
					"One or more category IDs are invalid",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			const updated = await this.categoryRepository.reorder(data);
			return ServiceResponse.success(
				"Categories reordered",
				updated,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error reordering categories:", error);
			return ServiceResponse.failure(
				"Failed to reorder categories",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}
}

export const categoryService = new CategoryService();
