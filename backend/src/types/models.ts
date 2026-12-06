import type { Optional } from "sequelize";

export type RoleCode = "client" | "manager" | "admin";
export type OrderStatus = "new" | "pending" | "completed" | "cancelled";

export interface User {
  id: number;
  login: string;
  full_name: string;
  role_code: RoleCode;
  role_name: string;
}

export interface Category {
  id: number;
  name: string;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  size: string;
  quantity: number;
}

export interface Product {
  id: number;
  name: string;
  category_id: number;
  manufacturer_name: string;
  composition: string;
  description: string;
  base_price: number;
  image: string | null;
}

export interface OrderItem {
  id: number;
  order_id: number;
  variant_id: number;
  product_id: number;
  product_name: string;
  manufacturer_name: string;
  size: string;
  quantity: number;
  unit_price: number;
}

export interface Order {
  id: number;
  user_id: number;
  client_full_name: string;
  order_date: string;
  status: OrderStatus;
}

export type UserCreation = Optional<User, "id">;
export type CategoryCreation = Optional<Category, "id">;
export type ProductCreation = Optional<Product, "id" | "image">;
export type ProductVariantCreation = Optional<ProductVariant, "id">;
export type OrderCreation = Optional<Order, "id">;
export type OrderItemCreation = Optional<OrderItem, "id">;
