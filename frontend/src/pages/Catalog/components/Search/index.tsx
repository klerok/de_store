import styles from "./styles/index.module.css";
import type { CatalogFilters, Category, SortOrder } from "../../../../types";

interface SearchProps {
  categories: Category[];
  filters: CatalogFilters;
  onFiltersChange: (next: CatalogFilters) => void;
}

export default function Search({
  categories,
  filters,
  onFiltersChange,
}: SearchProps) {
  const updateFilter = <K extends keyof CatalogFilters>(
    field: K,
    value: CatalogFilters[K]
  ) => {
    onFiltersChange({ ...filters, [field]: value });
  };
  return (
    <div className={styles.filterBar}>
      <div className={styles.search}>
        <input
          className={styles.input}
          type="search"
          value={filters.search}
          onChange={(event) => updateFilter("search", event.target.value)}
          placeholder="Поиск по названию и описанию"
          aria-label="Поиск по названию и описанию"
        />
      </div>
      <select
        aria-label="Выберите категорию"
        className={styles.select}
        value={filters.categoryId || "all"}
        onChange={(e) =>
          updateFilter(
            "categoryId",
            e.target.value === "all" ? "" : e.target.value
          )
        }
      >
        <option value="all">Все категории</option>
        {categories.map((category) => (
          <option key={category.id} value={String(category.id)}>
            {category.name}
          </option>
        ))}
      </select>

      <select
        value={filters.sortBy}
        onChange={(event) =>
          updateFilter("sortBy", event.target.value as SortOrder)
        }
        aria-label="Сортировка"
        className={styles.select}
      >
        <option value="">Цена: без сортировки</option>
        <option value="price_asc">Цена: по возрастанию</option>
        <option value="price_desc">Цена: по убыванию</option>
      </select>
    </div>
  );
}
