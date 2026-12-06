import { Op } from "sequelize";
import { Order, OrderItem } from "../models";

const DISCOUNT_PERCENT = 25;

export function getMonthAgo(from: Date = new Date()): Date {
  const d = new Date(from);
  d.setMonth(d.getMonth() - 1);
  return d;
}

export async function hasRecentNonCancelledOrders(
  productId: number,
  from: Date = new Date()
): Promise<boolean> {
  const since = getMonthAgo(from);
  const sinceStr = since.toISOString().slice(0, 10);

  const item = await OrderItem.findOne({
    where: {
      product_id: productId,
    },
    include: [
      {
        model: Order,
        as: "order",
        required: true,
        where: {
          status: {
            [Op.ne]: "cancelled",
          },
          order_date: {
            [Op.gte]: sinceStr,
          },
        },
      },
    ],
  });

  return item !== null;
}

export async function getProductDiscount(
  product_id: number,
  base_price: number
): Promise<{ discountPercent: number; finalPrice: number }> {
  const price = Number(base_price);
  const hasOrders = await hasRecentNonCancelledOrders(product_id);

  const discountPercent = hasOrders ? 0 : DISCOUNT_PERCENT;
  const finalPrice = Math.round(price * (1 - discountPercent / 100));

  return { discountPercent, finalPrice };
}
