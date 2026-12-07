import { useEffect, useState } from "react";
import type { CatalogFilters, EnrichedProduct } from "../types";
import { getProducts } from "../api/products";

export function useCatalog() {
  const [filters, setFiltersState] = useState<CatalogFilters>({
    search: "",
    categoryId: "",
    sortBy: "",
  });
  const [products, setProducts] = useState<EnrichedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  function setFilters(next: CatalogFilters) {
    setLoading(true);
    setError(null);
    setFiltersState(next);
  }

  useEffect(() => {
    let cancelled = false;

    getProducts(filters)
      .then((data) => {
        if (!cancelled) setProducts(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setProducts([]);
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filters]);

  return { filters, setFilters, products, loading, error };
}
