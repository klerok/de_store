import type { DraftItem } from "../types";

export function getItemsTotal(items: DraftItem[]): number {
  return items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
}
