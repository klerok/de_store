import type {
  Category,
  EnrichedProduct,
  Order,
  Product,
  DraftItem,
} from "../types";

export function hasOrdersInPreviousMonth(
  productId: number,
  orders: Order[],
  today: Date = new Date()
): boolean {
  const prevMonthDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const targetYear = prevMonthDate.getFullYear();
  const targetMonth = prevMonthDate.getMonth();

  return orders.some((order) => {
    const orderDate = new Date(order.order_date);
    const samePrevMonth =
      orderDate.getFullYear() === targetYear &&
      orderDate.getMonth() === targetMonth;

    if (!samePrevMonth) {
      return false;
    }
    return order.items.some((item) => item.product_id === productId);
  });
}

export function getItemsTotal(items: DraftItem[]): number {
  return items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
}

export function getTotalStock(product: Product): number {
  return product.variants.reduce((sum, variant) => sum + variant.quantity, 0);
}

export function enrichProduct(
  product: Product,
  categories: Category[],
  orders: Order[]
): EnrichedProduct {
  const totalStock = getTotalStock(product);
  const hadOrders = hasOrdersInPreviousMonth(product.id, orders);
  const discountPercent = hadOrders ? 0 : 25;
  const discountedPrice = Math.round(
    product.base_price * (1 - discountPercent / 100)
  );
  const category = categories.find((c) => c.id === product.category_id);
  const categoryName = category ? category.name : "Без категории";

  return {
    ...product,
    categoryName,
    totalStock,
    stockLabel: totalStock > 5 ? "много" : "мало",
    isLowStock: totalStock <= 3,
    discountPercent,
    discountedPrice,
  };
}
