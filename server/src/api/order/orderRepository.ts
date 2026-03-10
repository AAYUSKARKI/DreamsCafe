import { prisma } from "@/common/lib/prisma";
import type { Order, OrderMetadataInput, OrderItemInput, UpdateOrderStatus } from "./orderModel";

export class OrderRepository {
  async createOrder(userId: string, orderData: OrderMetadataInput, items: OrderItemInput[]): Promise<Order> {
    return prisma.order.create({
      data: {
        ...orderData,
        userId,
        items: {
          create: items.map(item => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            price: item.price,
            notes: item.notes,
          })),
        },
      },
      include: {
        items: true,
      },
    });
  }

  async findById(id: string) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { menuItem: true } },
        user: { select: { name: true, email: true } },
      },
    });
  }

  async updateStatus(id: string, data: UpdateOrderStatus): Promise<Order> {
    return prisma.order.update({
      where: { id },
      data,
    });
  }

  async getUserOrderHistory(userId: string): Promise<Order[]> {
    return prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}