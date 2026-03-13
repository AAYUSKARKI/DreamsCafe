import { prisma } from "@/common/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type {
	CreateMenuItem,
	MenuItem,
	MenuItemQuery,
	UpdateMenuItem,
} from "./menuItemModel";

export class MenuItemRepository {
	async findAll(query?: MenuItemQuery): Promise<MenuItem[]> {
		const where: Prisma.MenuItemWhereInput = {};

		if (query) {
			if (query.categoryId) where.categoryId = query.categoryId;
			if (query.isVeg !== undefined) where.isVeg = query.isVeg;
			if (query.isAvailable !== undefined)
				where.isAvailable = query.isAvailable;
			if (query.search) {
				where.OR = [
					{ name: { contains: query.search, mode: "insensitive" } },
					{ description: { contains: query.search, mode: "insensitive" } },
				];
			}
		} else {
			// Default: only available items for public consumers
			where.isAvailable = true;
		}

		return prisma.menuItem.findMany({
			where,
			include: { category: true },
			orderBy: query?.sortBy
				? { [query.sortBy]: query.sortOrder ?? "asc" }
				: { name: "asc" },
		});
	}

	async findById(id: string): Promise<MenuItem | null> {
		return prisma.menuItem.findUnique({
			where: { id },
			include: { category: true },
		});
	}

	async findAvailableByIds(ids: string[]): Promise<MenuItem[]> {
		return prisma.menuItem.findMany({
			where: { id: { in: ids }, isAvailable: true },
		});
	}

	async findByCategory(categoryId: string): Promise<MenuItem[]> {
		return prisma.menuItem.findMany({
			where: { categoryId, isAvailable: true },
			include: { category: true },
			orderBy: { name: "asc" },
		});
	}

	async create(data: CreateMenuItem, imageUrl: string): Promise<MenuItem> {
		return prisma.menuItem.create({
			data: { ...data, image: imageUrl },
			include: { category: true },
		});
	}

	async update(
		id: string,
		data: UpdateMenuItem,
		imageUrl?: string,
	): Promise<MenuItem> {
		return prisma.menuItem.update({
			where: { id },
			data: imageUrl ? { ...data, image: imageUrl } : data,
			include: { category: true },
		});
	}

	async toggleAvailability(
		id: string,
		isAvailable: boolean,
	): Promise<MenuItem> {
		return prisma.menuItem.update({
			where: { id },
			data: { isAvailable },
			include: { category: true },
		});
	}

	async delete(id: string): Promise<MenuItem> {
		return prisma.menuItem.delete({
			where: { id },
		});
	}

	async hasActiveOrderItems(menuItemId: string): Promise<boolean> {
		const count = await prisma.orderItem.count({
			where: {
				menuItemId,
				order: {
					status: {
						notIn: ["COMPLETED", "CANCELLED"],
					},
				},
			},
		});
		return count > 0;
	}
}
