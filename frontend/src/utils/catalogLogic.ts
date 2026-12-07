import type { DraftItem, User } from "../types";

export function getItemsTotal(items: DraftItem[]): number {
  return items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);
}

export function isStaff(user: User): boolean {
  return user.role_code === "manager" || user.role_code === "admin";
}

export function isAdmin(user: User): boolean {
  return user.role_code === "admin";
}
