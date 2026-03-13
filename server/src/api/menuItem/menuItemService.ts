import { StatusCodes } from "http-status-codes";
import { uploadOnCloudinary, deleteFromCloudinary } from "@/common/lib/cloudinary";
import logger from "@/common/utils/logger";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import type {
	CreateMenuItem,
	MenuItem,
	MenuItemQuery,
	UpdateMenuItem,
} from "./menuItemModel";
import { MenuItemRepository } from "./menuItemRepository";

export class MenuItemService {
	private menuItemRepository: MenuItemRepository;

	constructor(
		menuItemRepository: MenuItemRepository = new MenuItemRepository(),
	) {
		this.menuItemRepository = menuItemRepository;
	}

	// ─────────────────────────────────────────────
	// READ
	// ─────────────────────────────────────────────

	async findAll(
		query?: MenuItemQuery,
	): Promise<ServiceResponse<MenuItem[] | null>> {
		try {
			const items = await this.menuItemRepository.findAll(query);
			return ServiceResponse.success(
				"Menu items retrieved",
				items,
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

	async findById(id: string): Promise<ServiceResponse<MenuItem | null>> {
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
				item,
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
	): Promise<ServiceResponse<MenuItem[] | null>> {
		try {
			const items = await this.menuItemRepository.findByCategory(categoryId);
			return ServiceResponse.success(
				"Menu items retrieved",
				items,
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
	): Promise<ServiceResponse<MenuItem | null>> {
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
				item,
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
	): Promise<ServiceResponse<MenuItem | null>> {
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
				// Upload new image first
				const uploadResult = await uploadOnCloudinary(menuImage.path);
				if (!uploadResult) {
					return ServiceResponse.failure(
						"Failed to upload menu image",
						null,
						StatusCodes.INTERNAL_SERVER_ERROR,
					);
				}
				newImageUrl = uploadResult.secure_url;

				// Delete old image from Cloudinary (best-effort, don't fail the request)
				try {
					const oldPublicId = extractCloudinaryPublicId(existing.image);
					if (oldPublicId) await deleteFromCloudinary(oldPublicId);
				} catch (e) {
					logger.warn("Could not delete old Cloudinary image:", e);
				}
			}

			const item = await this.menuItemRepository.update(id, data, newImageUrl);
			return ServiceResponse.success(
				"Menu item updated",
				item,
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
	): Promise<ServiceResponse<MenuItem | null>> {
		try {
			const existing = await this.menuItemRepository.findById(id);
			if (!existing) {
				return ServiceResponse.failure(
					"Menu item not found",
					null,
					StatusCodes.NOT_FOUND,
				);
			}

			const item = await this.menuItemRepository.toggleAvailability(
				id,
				isAvailable,
			);
			return ServiceResponse.success(
				`Menu item marked as ${isAvailable ? "available" : "unavailable"}`,
				item,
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

			// Guard: block deletion if item is part of an active order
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

			// Best-effort Cloudinary cleanup
			try {
				const publicId = extractCloudinaryPublicId(existing.image);
				if (publicId) await deleteFromCloudinary(publicId);
			} catch (e) {
				logger.warn("Could not delete Cloudinary image on item delete:", e);
			}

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
 * Extracts the Cloudinary public_id from a secure_url.
 * e.g. "https://res.cloudinary.com/demo/image/upload/v1234/folder/file.jpg"
 *       → "folder/file"
 */
function extractCloudinaryPublicId(url: string): string | null {
	try {
		const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-z]+$/i);
		return match ? match[1] : null;
	} catch {
		return null;
	}
}

export const menuItemService = new MenuItemService();