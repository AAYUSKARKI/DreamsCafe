import { prisma } from "@/common/lib/prisma";
import type { CreateMenuItem, UpdateMenuItem, MenuItem } from "./menuItemModel";

export class MenuItemRepository {
  async findAll(includeInactive = false): Promise<MenuItem[]> {
    return prisma.menuItem.findMany({
      where: includeInactive ? {} : { isAvailable: true },
      include: { category: true },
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
    });
  }

  async create(data: CreateMenuItem): Promise<MenuItem> {
    return prisma.menuItem.create({ data });
  }

  async update(id: string, data: UpdateMenuItem): Promise<MenuItem> {
    return prisma.menuItem.update({
      where: { id },
      data,
    });
  }
}