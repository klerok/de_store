import styles from "./styles/index.module.css";
import data from "../../data/mockData.json";
import Search from "./components/Search";
import { useCatalog } from "../../hooks/useCatalog";
import ProductCard from "./components/ProductCard/ProductCard";
import type { Category, Product, Order } from "../../types";
import { enrichProduct } from "../../utils/catalogLogic";

interface CatalogProps {
  products: Product[];
  categories: Category[];
  orders: Order[];
}

export default function Catalog({
  products,
  categories,
  orders,
}: CatalogProps) {
  const { catalogTitle } = data.variantA;
  const { filters, setFilters } = useCatalog();
  const enrichedProducts = products.map((product) =>
    enrichProduct(product, categories, orders)
  );

  return (
    <section>
      <div className={styles.container}>
        <div className={styles.pageBar}>
          <h1>{catalogTitle}</h1>
        </div>
        <Search
          categories={categories}
          filters={filters}
          onFiltersChange={setFilters}
        />
        {enrichedProducts.length === 0 ? (
          <p className={styles.summary}>Найдено товаров: {enrichedProducts.length}</p>
        ) : (
          <div className={styles.catalogList}>
            {enrichedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
