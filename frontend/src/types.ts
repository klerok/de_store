export type RoleCode = "client" | "manager" | "admin";

export type NoticeType = "info" | "warning" | "error";

export type SortOrder = "" | "price_asc" | "price_desc";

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
  size: string;
  quantity: number;
}

export interface Product {
  id: number;
  name: string;
  category_id: number;
  category_name: string;
  manufacturer_name: string;
  composition: string;
  description: string;
  base_price: number;
  image: string;
  variants: ProductVariant[];
}

export interface EnrichedProduct extends Product {
  categoryName: string;
  totalStock: number;
  stockLabel: "много" | "мало";
  isLowStock: boolean;
  discountPercent: number;
  discountedPrice: number;
}

export interface DraftItem {
  variant_id: number;
  product_id: number;
  product_name: string;
  manufacturer_name: string;
  size: string;
  quantity: number;
  unit_price: number;
}

export interface OrderItem extends DraftItem {
  id: number;
}

export interface Order {
  id: number;
  user_id: number;
  client_full_name: string;
  order_date: string;
  status?: OrderStatus;
  items: OrderItem[];
}

export interface Dataset {
  companyName: string;
  catalogTitle: string;
  users: User[];
  categories: Category[];
  products: Product[];
  orders: Order[];
}

export interface AppState {
  products: Product[];
  orders: Order[];
}

export interface Notice {
  type: NoticeType;
  title: string;
  message: string;
}

export interface CatalogFilters {
  search: string;
  categoryId: string;
  sortBy: SortOrder;
}
