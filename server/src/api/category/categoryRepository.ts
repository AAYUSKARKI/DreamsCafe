import { prisma } from "@/common/lib/prisma";
import type { CreateCategory, UpdateCategory, Category } from "./categoryModel";

export class CategoryRepository {
  async findAll(): Promise<Category[]> {
    return prisma.category.findMany({
      orderBy: { order: 'asc' },
    });
  }

  async findById(id: string): Promise<Category | null> {
    return prisma.category.findUnique({ where: { id } });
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
}