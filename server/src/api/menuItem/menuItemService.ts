import { StatusCodes } from "http-status-codes";
import logger from "@/common/utils/logger";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import type { CreateMenuItem, MenuItem, UpdateMenuItem } from "./menuItemModel";
import { MenuItemRepository } from "./menuItemRepository";

export class MenuItemService {
    private menuItemRepository: MenuItemRepository;

    constructor(menuItemRepository: MenuItemRepository = new MenuItemRepository()) {
        this.menuItemRepository = menuItemRepository;
    }

    async findAll(): Promise<ServiceResponse<MenuItem[] | null>> {
        try {
            const items = await this.menuItemRepository.findAll();
            return ServiceResponse.success("Menu items retrieved", items);
        } catch (error) {
            logger.error("Error fetching menu items:", error);
            return ServiceResponse.failure("Error fetching menu items", null, StatusCodes.INTERNAL_SERVER_ERROR);
        }
    }

    async create(data: CreateMenuItem): Promise<ServiceResponse<MenuItem | null>> {
        try {
            const item = await this.menuItemRepository.create(data);
            return ServiceResponse.success("Menu item created", item, StatusCodes.CREATED);
        } catch (error) {
            logger.error("Error creating menu item:", error);
            return ServiceResponse.failure("Error creating menu item", null, StatusCodes.INTERNAL_SERVER_ERROR);
        }
    }
}

export const menuItemService = new MenuItemService();