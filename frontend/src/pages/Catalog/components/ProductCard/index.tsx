import styles from "./styles/index.module.css";
import placeholder from "../../../../assets/placeholder.png";
import type { EnrichedProduct } from "../../../../types";
import { Link } from "react-router-dom";

interface ProductCardProps {
  product: EnrichedProduct;
}

export default function ProductCard({ product }: ProductCardProps) {
  const cardClass = product.isLowStock
    ? `${styles.productCard} ${styles.lowStock}`
    : styles.productCard;
  return (
    <Link to={`/product/${product.id}`} className={styles.productLink}>
      <article className={cardClass}>
        <img
          src={product.image || placeholder}
          alt={product.name}
          className={styles.productThumb}
        />

        <div>
          <h3 className={styles.productTitle}>
            {product.manufacturer_name} | {product.name}
          </h3>
          <div className={styles.productMeta}>
            <span>Категория: {product.categoryName}</span>
            <span>
              Остаток: {product.stockLabel} ({product.totalStock})
            </span>
            <span>Состав: {product.composition}</span>
          </div>
        </div>

        <div className={styles.productPriceCol}>
          {product.discountPercent > 0 && (
            <span className={styles.priceOld}>{product.base_price} ₽</span>
          )}
          <span className={styles.priceCurrent}>
            {product.discountedPrice} ₽
          </span>
          {product.discountPercent > 0 && (
            <span className={styles.discountBadge}>
              Скидка -{product.discountPercent}%
            </span>
          )}
        </div>
      </article>
    </Link>
  );
}
