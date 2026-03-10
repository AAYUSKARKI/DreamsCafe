import { StatusCodes } from "http-status-codes";
import logger from "@/common/utils/logger";
import { ServiceResponse } from "@/common/utils/serviceResponse";
import type { CreateOrder, Order, OrderItemInput, OrderMetadataInput } from "./orderModel";
import { OrderRepository } from "./orderRepository";
import { MenuItemRepository } from "../menuItem/menuItemRepository";
import { Prisma } from "@/generated/prisma/client";

export class OrderService {
    private orderRepository: OrderRepository;
    private menuItemRepository: MenuItemRepository;

    constructor(
        orderRepository: OrderRepository = new OrderRepository(),
        menuItemRepository: MenuItemRepository = new MenuItemRepository()
    ) {
        this.orderRepository = orderRepository;
        this.menuItemRepository = menuItemRepository;
    }

    async createOrder(userId: string, data: CreateOrder): Promise<ServiceResponse<Order | null>> {
        try {
            // 1. Bulk fetch for O(1) database complexity
            const menuItemIds = data.items.map((item) => item.menuItemId);
            const menuItems = await this.menuItemRepository.findAvailableByIds(menuItemIds);

            // Validate that all requested items exist and are available
            if (menuItems.length !== menuItemIds.length) {
                return ServiceResponse.failure(
                    "One or more items are unavailable or do not exist", 
                    null, 
                    StatusCodes.BAD_REQUEST
                );
            }

            const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));
            let subTotal = new Prisma.Decimal(0);

            // 2. Map Items & Calculate Totals using Decimal arithmetic
            const orderItemsData: OrderItemInput[] = data.items.map((item) => {
                const menuItem = menuItemMap.get(item.menuItemId);
                if (!menuItem) throw new Error(`Mapping failed for ID: ${item.menuItemId}`);

                const unitPrice = new Prisma.Decimal(menuItem.price);
                const quantity = new Prisma.Decimal(item.quantity);
                
                // Native Decimal multiplication: unitPrice * quantity
                subTotal = subTotal.add(unitPrice.mul(quantity));

                return {
                    menuItemId: item.menuItemId,
                    quantity: item.quantity,
                    price: unitPrice, 
                    notes: item.notes ?? null,
                };
            });

            // 3. Precise Financial Metadata
            const taxRate = new Prisma.Decimal(0.13); // 13% VAT
            const taxAmount = subTotal.mul(taxRate);
            const grandTotal = subTotal.add(taxAmount);

            const metadata: OrderMetadataInput = {
                phone: data.phone,
                address: data.address,
                orderNote: data.orderNote ?? null,
                paymentMethod: data.paymentMethod,
                subTotal,
                taxAmount,
                discount: new Prisma.Decimal(0),
                grandTotal,
            };

            // 4. Modular Repository Call
            const order = await this.orderRepository.createOrder(userId, metadata, orderItemsData);

            return ServiceResponse.success("Order placed successfully", order, StatusCodes.CREATED);

        } catch (error) {
            logger.error("Error creating order:", error);
            return ServiceResponse.failure("Order creation failed", null, StatusCodes.INTERNAL_SERVER_ERROR);
        }
    }

    async markAsPaid(orderId: string, cashierId: string): Promise<ServiceResponse<Order | null>> {
        try {
            const updatedOrder = await this.orderRepository.updateStatus(orderId, {
                paymentStatus: "PAID",
                status: "COMPLETED",
                processedById: cashierId,
            });

            return ServiceResponse.success("Payment recorded", updatedOrder, StatusCodes.OK);
        } catch (error) {
            logger.error("Error processing payment:", error);
            return ServiceResponse.failure("Failed to process payment", null, StatusCodes.INTERNAL_SERVER_ERROR);
        }
    }

    async getOrderById(id: string): Promise<ServiceResponse<Order | null>> {
        try {
            const order = await this.orderRepository.findById(id);
            return ServiceResponse.success("Order retrieved successfully", order, StatusCodes.OK);
        } catch (error) {
            logger.error("Error retrieving order:", error);
            return ServiceResponse.failure("Error retrieving order", null, StatusCodes.INTERNAL_SERVER_ERROR);
        }
    }
    
    async getUserOrderHistory(userId: string): Promise<ServiceResponse<Order[] | null>> {
        try {
            const orders = await this.orderRepository.getUserOrderHistory(userId);
            return ServiceResponse.success("Order history retrieved successfully", orders, StatusCodes.OK);
        } catch (error) {
            logger.error("Error retrieving order history:", error);
            return ServiceResponse.failure("Error retrieving order history", null, StatusCodes.INTERNAL_SERVER_ERROR);
        }
    }
}

export const orderService = new OrderService();