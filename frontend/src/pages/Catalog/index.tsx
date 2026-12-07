import styles from "./styles/index.module.css";
import Search from "./components/Search";
import { useCatalog } from "../../hooks/useCatalog";
import ProductCard from "./components/ProductCard";
import type { Category, User } from "../../types";
import { useEffect, useState } from "react";
import { getCategories } from "../../api/categories";

interface CatalogProps {
  user: User | null;
}

export default function Catalog({ user }: CatalogProps) {
  const { filters, setFilters, products, loading, error } = useCatalog();
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  return (
    <section>
      <div className={styles.container}>
        <div className={styles.pageBar}>
          <h1>Каталог товаров</h1>
        </div>
        {user && (
          <Search
            categories={categories}
            filters={filters}
            onFiltersChange={setFilters}
          />
        )}
        {loading && <p>Загрузка...</p>}
        {error && <p className={styles.summary}>{error}</p>}
        {!loading &&
          !error &&
          (products.length === 0 ? (
            <p>Товаров не найдено</p>
          ) : (
            <div className={styles.catalogList}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ))}
      </div>
    </section>
  );
}
