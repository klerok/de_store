import { useEffect, useState } from "react";
import type { Product, CatalogFilters } from "../types";
import { getProducts } from "../api/products";

export function useCatalog() {
  const [filters, setFilters] = useState<CatalogFilters>({
    search: "",
    categoryId: "",
    sortBy: "",
  });
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    let cancelled = false;
    getProducts(filters).then((data) => {
      if (!cancelled) {
        setProducts(data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [filters]);

  return { filters, setFilters, products };
}
