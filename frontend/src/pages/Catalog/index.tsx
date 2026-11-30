import styles from "./styles/index.module.css";
import data from "../../data/mockData.json";
import Search from "./components/Search";
import { useCatalog } from "../../hooks/useCatalog";

export default function Catalog() {
  const { catalogTitle, categories } = data.variantA;
  const { filters, setFilters, products } = useCatalog();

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
        <p className={styles.summary}>Найдено товаров: {products.length}</p>
        {/* TODO: Product List and Product card */}
      </div>
    </section>
  );
}
