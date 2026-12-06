import type { CatalogFilters, EnrichedProduct } from "../types";
import { apiRequest } from "../services/api";

export async function getProducts(
  filters: CatalogFilters
): Promise<EnrichedProduct[]> {
  const params = new URLSearchParams();
  if (filters.search.trim()) {
    params.set("search", filters.search.trim());
  }
  if (filters.categoryId) {
    params.set("categoryId", filters.categoryId);
  }
  if (filters.sortBy) {
    params.set("sort", filters.sortBy);
  }

  const query = params.toString();
  const path = query ? `/products?${query}` : "/products";
  return apiRequest<EnrichedProduct[]>(path);
}

export async function getProductById(id: number): Promise<EnrichedProduct> {
  return apiRequest<EnrichedProduct>(`/products/${id}`);
}
