import type { DraftItem, Order, OrderStatus } from "../types";
import { apiRequest } from "../services/api";

export async function getOrders(userId: number): Promise<Order[]> {
  return apiRequest<Order[]>("/orders", { userId });
}

export async function createOrder(
  userId: number,
  items: DraftItem[],
  clientUserId?: number
): Promise<Order> {
  return apiRequest<Order>("/orders", {
    method: "POST",
    userId,
    body: {
      items: items.map((item) => ({
        productId: item.product_id,
        variantId: item.variant_id,
        quantity: item.quantity,
      })),
      ...(clientUserId ? { clientUserId } : {}),
    },
  });
}

export async function updateOrderStatus(
  userId: number,
  orderId: number,
  status: OrderStatus
): Promise<Order> {
  return apiRequest<Order>(`/orders/${orderId}`, {
    method: "PATCH",
    userId,
    body: { status },
  });
}

export async function deleteOrder(
  userId: number,
  orderId: number
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>(`/orders/${orderId}`, {
    method: "DELETE",
    userId,
  });
}
