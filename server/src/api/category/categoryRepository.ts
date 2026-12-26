
import { prisma } from "@/common/lib/prisma";
import type {
	Category,
	CreateCategory,
	ReorderCategory,
	UpdateCategory,
} from "./categoryModel";

export class CategoryRepository {
	// Public: only active categories, ordered by displayOrder
	async findAll(): Promise<Category[]> {
		return prisma.category.findMany({
			where: { isActive: true },
			orderBy: { displayOrder: "asc" },
		});
	}

	// Admin: all categories regardless of status
	async findAllAdmin(): Promise<Category[]> {
		return prisma.category.findMany({
			orderBy: { displayOrder: "asc" },
		});
	}

	async findById(id: string): Promise<Category | null> {
		return prisma.category.findUnique({
			where: { id },
		});
	}

	async findByName(name: string): Promise<Category | null> {
		return prisma.category.findFirst({
			where: {
				name: {
					equals: name,
					mode: "insensitive",
				},
			},
		});
	}

	async getMaxOrder(): Promise<number> {
		const result = await prisma.category.aggregate({
			_max: { displayOrder: true },
		});

		return result._max?.displayOrder ?? 0;
	}

	async create(data: CreateCategory): Promise<Category> {
		return prisma.category.create({ data });
	}

	async update(id: string, data: UpdateCategory): Promise<Category> {
		return prisma.category.update({
			where: { id },
			data,
		});
	}

	async delete(id: string): Promise<Category> {
		return prisma.category.update({
			where: { id },
			data:{
			isActive:false
			}
		});
	}

	async toggleStatus(id: string, isActive: boolean): Promise<Category> {
		return prisma.category.update({
			where: { id },
			data: { isActive },
		});
	}

	async reorder(data: ReorderCategory): Promise<Category[]> {
		return prisma.$transaction(async (tx) => {
			await Promise.all(
				data.map((item) =>
					tx.category.update({
						where: { id: item.id },
						data: { displayOrder: item.displayOrder },
					}),
				),
			);

			return tx.category.findMany({
				orderBy: { displayOrder: "asc" },
			});
		});
	}

	async countByIds(ids: string[]): Promise<number> {
		return prisma.category.count({
			where: { id: { in: ids } },
		});
	}

	async hasMenuItems(id: string): Promise<boolean> {
		const count = await prisma.menuItem.count({
			where: { categoryId: id, isActive: true },
		});

		return count > 0;
	}
}