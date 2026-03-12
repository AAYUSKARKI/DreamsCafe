import { prisma } from "@/common/lib/prisma";
import type {
	Category,
	CreateCategory,
	ReorderCategory,
	UpdateCategory,
} from "./categoryModel";

export class CategoryRepository {
	async findAll(): Promise<Category[]> {
		return prisma.category.findMany({
			orderBy: { order: "asc" },
			where: { isActive: true },
		});
	}

	async findById(id: string): Promise<Category | null> {
		return prisma.category.findUnique({ where: { id } });
	}

	async findByName(name: string): Promise<Category | null> {
		return prisma.category.findUnique({ where: { name } });
	}

	async getMaxOrder(): Promise<number> {
		const result = await prisma.category.aggregate({
			_max: { order: true },
		});
		return result._max.order ?? 0;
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
		return prisma.category.delete({ where: { id } });
	}

	async reorder(data: ReorderCategory): Promise<Category[]> {
		return prisma.$transaction(async (tx) => {
			for (const item of data) {
				await tx.category.update({
					where: { id: item.id },
					data: { order: item.order },
				});
			}
			return tx.category.findMany({ orderBy: { order: "asc" } });
		});
	}

	async countByIds(ids: string[]): Promise<number> {
		return prisma.category.count({
			where: {
				id: { in: ids },
			},
		});
	}

	async toggleStatus(id: string, isActive: boolean): Promise<Category> {
		return prisma.category.update({
			where: { id },
			data: { isActive },
		});
	}
}
