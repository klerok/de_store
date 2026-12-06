import type { Category } from "../types";
import { apiRequest } from "../services/api";

export async function getCategories(): Promise<Category[]> {
  return apiRequest<Category[]>("/categories");
}
