
import { StatusCodes } from "http-status-codes";
import {
	deleteFromCloudinary,
	uploadOnCloudinary,
} from "@/common/lib/cloudinary";
import logger from "@/common/utils/logger";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import type {
	CreateMenuItem,
	MenuItemResponse,
	MenuItemQuery,
	UpdateMenuItem,
} from "./menuItemModel";
import {
	MenuItemRepository,
	type MenuItemRecord,
} from "./menuItemRepository";

export class MenuItemService {
	private menuItemRepository: MenuItemRepository;

	constructor(
		menuItemRepository: MenuItemRepository = new MenuItemRepository(),
	) {
		this.menuItemRepository = menuItemRepository;
	}

	/**
	 * Convert Prisma Decimal values into strings
	 * so the result matches MenuItemResponse.
	 */
	private serializeMenuItem(item: MenuItemRecord): MenuItemResponse {
		const { category, ...menuItem } = item;

		return {
			...menuItem,
			price: item.price.toString(),
			variants: item.variants.map((variant) => ({
				...variant,
				price: variant.price.toString(),
			})),
		};
	}

	// ─────────────────────────────────────────────
	// READ
	// ─────────────────────────────────────────────

	async findAll(
		query?: MenuItemQuery,
	): Promise<ServiceResponse<MenuItemResponse[] | null>> {
		try {
			const items = await this.menuItemRepository.findAll(query);

			return ServiceResponse.success(
				"Menu items retrieved",
				items.map((item) => this.serializeMenuItem(item)),
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error fetching menu items:", error);
			return ServiceResponse.failure(
				"Error fetching menu items",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async findById(
		id: string,
	): Promise<ServiceResponse<MenuItemResponse | null>> {
		try {
			const item = await this.menuItemRepository.findById(id);

			if (!item) {
				return ServiceResponse.failure(
					"Menu item not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			return ServiceResponse.success(
				"Menu item retrieved",
				this.serializeMenuItem(item),
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error fetching menu item:", error);
			return ServiceResponse.failure(
				"Error fetching menu item",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	async findByCategory(
		categoryId: string,
	): Promise<ServiceResponse<MenuItemResponse[] | null>> {
		try {
			const items =
				await this.menuItemRepository.findByCategory(categoryId);

			return ServiceResponse.success(
				"Menu items retrieved",
				items.map((item) => this.serializeMenuItem(item)),
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error fetching menu items by category:", error);
			return ServiceResponse.failure(
				"Error fetching menu items",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// CREATE
	// ─────────────────────────────────────────────

	async create(
		data: CreateMenuItem,
		menuImage: Express.Multer.File,
	): Promise<ServiceResponse<MenuItemResponse | null>> {
		try {
			const uploadResult = await uploadOnCloudinary(menuImage.path);

			if (!uploadResult) {
				return ServiceResponse.failure(
					"Failed to upload menu image",
					null,
					StatusCodes.INTERNAL_SERVER_ERROR,
				);
			}

			const item = await this.menuItemRepository.create(
				data,
				uploadResult.secure_url,
			);

			return ServiceResponse.success(
				"Menu item created",
				this.serializeMenuItem(item),
				StatusCodes.CREATED,
			);
		} catch (error) {
			logger.error("Error creating menu item:", error);
			return ServiceResponse.failure(
				"Error creating menu item",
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
		data: UpdateMenuItem,
		menuImage?: Express.Multer.File,
	): Promise<ServiceResponse<MenuItemResponse | null>> {
		try {
			const existing = await this.menuItemRepository.findById(id);

			if (!existing) {
				return ServiceResponse.failure(
					"Menu item not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			let newImageUrl: string | undefined;

			if (menuImage) {
				const uploadResult = await uploadOnCloudinary(menuImage.path);

				if (!uploadResult) {
					return ServiceResponse.failure(
						"Failed to upload menu image",
						null,
						StatusCodes.INTERNAL_SERVER_ERROR,
					);
				}

				newImageUrl = uploadResult.secure_url;

				// Best-effort cleanup of the previous image.
				try {
					const oldPublicId = extractCloudinaryPublicId(
						existing.image,
					);

					if (oldPublicId) {
						await deleteFromCloudinary(oldPublicId);
					}
				} catch (error) {
					logger.warn(
						"Could not delete old Cloudinary image:",
						error,
					);
				}
			}

			const item = await this.menuItemRepository.update(
				id,
				data,
				newImageUrl,
			);

			return ServiceResponse.success(
				"Menu item updated",
				this.serializeMenuItem(item),
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error updating menu item:", error);
			return ServiceResponse.failure(
				"Error updating menu item",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// TOGGLE AVAILABILITY
	// ─────────────────────────────────────────────

	async toggleAvailability(
		id: string,
		isAvailable: boolean,
	): Promise<ServiceResponse<MenuItemResponse | null>> {
		try {
			const existing = await this.menuItemRepository.findById(id);

			if (!existing) {
				return ServiceResponse.failure(
					"Menu item not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			const item =
				await this.menuItemRepository.toggleAvailability(
					id,
					isAvailable,
				);

			return ServiceResponse.success(
				`Menu item marked as ${
					isAvailable ? "available" : "unavailable"
				}`,
				this.serializeMenuItem(item),
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error toggling availability:", error);
			return ServiceResponse.failure(
				"Error updating availability",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}

	// ─────────────────────────────────────────────
	// DELETE
	// ─────────────────────────────────────────────

	async delete(id: string): Promise<ServiceResponse<null>> {
		try {
			const existing = await this.menuItemRepository.findById(id);

			if (!existing) {
				return ServiceResponse.failure(
					"Menu item not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			const hasActiveOrders =
				await this.menuItemRepository.hasActiveOrderItems(id);

			if (hasActiveOrders) {
				return ServiceResponse.failure(
					"Cannot delete an item that is part of an active order. Mark it unavailable instead.",
					null,
					StatusCodes.CONFLICT,
				);
			}

			await this.menuItemRepository.delete(id);

			return ServiceResponse.success(
				"Menu item deleted",
				null,
				StatusCodes.OK,
			);
		} catch (error) {
			logger.error("Error deleting menu item:", error);
			return ServiceResponse.failure(
				"Error deleting menu item",
				null,
				StatusCodes.INTERNAL_SERVER_ERROR,
			);
		}
	}
}

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

/**
 * Extract Cloudinary public_id from a secure URL.
 */
function extractCloudinaryPublicId(
	url: string | null | undefined,
): string | null {
	if (!url) return null;

	try {
		const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z]+$/i);
		return match ? match[1] : null;
	} catch {
		return null;
	}
}

export const menuItemService = new MenuItemService();
