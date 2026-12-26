import { prisma } from "@/common/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

import type {
  CreateMenuItem,
  MenuItemQuery,
  UpdateMenuItem,
} from "./menuItemModel";

// ─────────────────────────────────────────────
// PRISMA RESPONSE TYPE
// ─────────────────────────────────────────────

const menuItemInclude = {
  category: true,
  variants: {
    orderBy: {
      displayOrder: "asc",
    },
  },
} satisfies Prisma.MenuItemInclude;

export type MenuItemRecord = Prisma.MenuItemGetPayload<{
  include: typeof menuItemInclude;
}>;

// ─────────────────────────────────────────────
// REPOSITORY
// ─────────────────────────────────────────────

export class MenuItemRepository {
  // GET ALL MENU ITEMS
  async findAll(query?: MenuItemQuery): Promise<MenuItemRecord[]> {
    const where: Prisma.MenuItemWhereInput = {
      // delete() is a soft delete, so hide inactive items by default
      isActive: query?.isActive ?? true,
    };

    // No default: the admin needs to see out-of-stock items too
    if (query?.isAvailable !== undefined) {
      where.isAvailable = query.isAvailable;
    }

    if (query?.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query?.isVeg !== undefined) {
      where.isVeg = query.isVeg;
    }

    if (query?.search) {
      where.OR = [
        { name: { contains: query.search, mode: "insensitive" } },
        { description: { contains: query.search, mode: "insensitive" } },
      ];
    }

    return prisma.menuItem.findMany({
      where,
      include: menuItemInclude,
      orderBy: [
        query ? { [query.sortBy]: query.sortOrder } : { displayOrder: "asc" },
        { id: "asc" }, // tie-breaker: keeps pages from repeating or skipping rows
      ],
      skip: query ? (query.page - 1) * query.limit : undefined,
      take: query?.limit,
    });
  }

  // GET MENU ITEM BY ID
  async findById(id: string): Promise<MenuItemRecord | null> {
    return prisma.menuItem.findUnique({
      where: { id },
      include: menuItemInclude,
    });
  }

  // GET AVAILABLE MENU ITEMS BY IDS
  async findAvailableByIds(
    ids: string[],
  ): Promise<MenuItemRecord[]> {
    return prisma.menuItem.findMany({
      where: {
        id: {
          in: ids,
        },
        isAvailable: true,
        isActive: true,
      },
      include: menuItemInclude,
    });
  }

  // GET MENU ITEMS BY CATEGORY
  async findByCategory(
    categoryId: string,
  ): Promise<MenuItemRecord[]> {
    return prisma.menuItem.findMany({
      where: {
        categoryId,
        isAvailable: true,
        isActive: true,
        category: {
          isActive: true,
        },
      },
      include: menuItemInclude,
      orderBy: {
        displayOrder: "asc",
      },
    });
  }

  // CREATE MENU ITEM
  async create(
    data: CreateMenuItem,
    imageUrl?: string | null,
  ): Promise<MenuItemRecord> {
    const { variants = [], ...fields } = data;
    return prisma.menuItem.create({
      data: {
        ...fields,
        ...(imageUrl !== undefined
          ? { image: imageUrl }
          : {}),
          variants: { create: variants.map(({ id, ...variant }) => variant) }
      },
      include: menuItemInclude,
    });
  }

  // UPDATE MENU ITEM
  async update(
    id: string,
    data: UpdateMenuItem,
    imageUrl?: string | null,
  ): Promise<MenuItemRecord> {
    const { variants, ...fields } = data;

    return prisma.$transaction(async (tx) => {
      // undefined = leave variants alone, [] = remove all
      if (variants) {
        const keptIds = variants.flatMap((v) => (v.id ? [v.id] : []));

        // Delete first so a removed name can be reused
        await tx.menuItemVariant.deleteMany({
          where: { menuItemId: id, id: { notIn: keptIds } },
        });

        // Park kept variants on temporary names so two can swap names
        // without hitting @@unique([menuItemId, name]). An id belonging to
        // another item throws P2025 and rolls everything back.
        for (const variantId of keptIds) {
          await tx.menuItemVariant.update({
            where: { id: variantId, menuItemId: id },
            data: { name: `__tmp__${variantId}` },
          });
        }

        for (const { id: variantId, ...variant } of variants) {
          if (variantId) {
            await tx.menuItemVariant.update({
              where: { id: variantId, menuItemId: id },
              data: variant,
            });
          } else {
            await tx.menuItemVariant.create({
              data: { ...variant, menuItemId: id },
            });
          }
        }
      }

      return tx.menuItem.update({
        where: { id },
        data: {
          ...fields,
          ...(imageUrl !== undefined ? { image: imageUrl } : {}),
        },
        include: menuItemInclude,
      });
    });
  }

  // TOGGLE AVAILABILITY
  async toggleAvailability(
    id: string,
    isAvailable: boolean,
  ): Promise<MenuItemRecord> {
    return prisma.menuItem.update({
      where: { id },
      data: {
        isAvailable,
      },
      include: menuItemInclude,
    });
  }

  // TOGGLE ACTIVE STATUS
  async toggleActive(
    id: string,
    isActive: boolean,
  ): Promise<MenuItemRecord> {
    return prisma.menuItem.update({
      where: { id },
      data: {
        isActive,
      },
      include: menuItemInclude,
    });
  }

  // SOFT DELETE MENU ITEM
  async delete(id: string): Promise<MenuItemRecord> {
    return prisma.menuItem.update({
      where: { id },
      data: {
        isActive: false,
        isAvailable: false,
      },
      include: menuItemInclude,
    });
  }

  // CHECK ACTIVE ORDER ITEMS
  async hasActiveOrderItems(
    menuItemId: string,
  ): Promise<boolean> {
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

  // CHECK WHETHER MENU ITEM EXISTS
  async exists(id: string): Promise<boolean> {
    const count = await prisma.menuItem.count({
      where: { id },
    });

    return count > 0;
  }
}