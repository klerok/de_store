import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import type { DraftItem, User, EnrichedProduct } from "../../types";
import styles from "./styles/index.module.css";
import placeholder from "../../assets/placeholder.png";
import { getProductById } from "../../api/products";
import { isStaff } from "../../utils/catalogLogic";

interface ProductDetailProps {
  user: User | null;
  onAddToDraft: (item: DraftItem) => void;
}

export default function ProductDetail({
  user,
  onAddToDraft,
}: ProductDetailProps) {
  const { id } = useParams();
  const [product, setProduct] = useState<EnrichedProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getProductById(Number(id))
      .then((data) => {
        if (!cancelled) setProduct(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Ошибка");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null
  );
  const selectedVariant =
    product?.variants.find((v) => v.id === selectedVariantId) ?? null;
  const [quantity, setQuantity] = useState("1");
  const navigate = useNavigate();

  if (loading) return <div className={styles.panel}>Загрузка...</div>;
  if (error) return <div className={styles.panel}>{error}</div>;
  if (!product) return <div className={styles.panel}>Товар не найден</div>;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!user || isStaff(user) || !product || !selectedVariant) return;

    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) return;
    if (qty > selectedVariant?.quantity) return;

    onAddToDraft({
      variant_id: selectedVariant.id,
      product_id: product.id,
      product_name: product.name,
      manufacturer_name: product.manufacturer_name,
      size: selectedVariant.size,
      quantity: qty,
      unit_price: product.discountedPrice,
    });

    navigate("/cart");
  }

  return (
    <div className={styles.panel}>
      <div className={styles.container}>
        <div className={styles.pageBar}>
          <h1>Карточка товара</h1>
        </div>
        <button
          className={styles.btn}
          type="button"
          onClick={() => navigate("/catalog")}
        >
          Назад
        </button>
      </div>

      <div className={styles.detailGrid}>
        <img
          src={product.image || placeholder}
          alt={product.name}
          className={styles.detailImage}
        />

        <div className={styles.content}>
          <h2 className={styles.productTitle}>
            {product.manufacturer_name} | {product.name}
          </h2>
          <dl className={styles.detailFields}>
            <dt>Категория</dt>
            <dd>{product.categoryName}</dd>
            <dt>Производитель</dt>
            <dd>{product.manufacturer_name}</dd>
            <dt>Описание</dt>
            <dd>{product.description}</dd>
            <dt>Состав</dt>
            <dd>{product.composition}</dd>
            <dt>Остаток</dt>
            <dd>
              {product.stockLabel} (всего {product.totalStock} пар)
            </dd>
            <dt>Цена</dt>
            <dd>
              {product.discountPercent > 0 && (
                <span className={styles.priceOld}>{product.base_price} ₽</span>
              )}{" "}
              <strong>{product.discountedPrice} ₽</strong>{" "}
              {product.discountPercent > 0 ? (
                <span className={styles.discountBadge}>
                  Скидка -{product.discountPercent}%
                </span>
              ) : (
                <span className={styles.muted}>без скидки</span>
              )}
            </dd>
          </dl>

          <strong>Размер:</strong>
          <div className={styles.sizeButtons}>
            {product.variants.map((variant) => {
              const available = variant.quantity;
              const selected = variant.id === selectedVariantId;

              return (
                <button
                  key={variant.id}
                  type="button"
                  className={
                    selected
                      ? `${styles.sizeButton} ${styles.sizeButtonActive}`
                      : styles.sizeButton
                  }
                  disabled={!user || available <= 0}
                  onClick={() => setSelectedVariantId(variant.id)}
                >
                  {variant.size} ({available})
                </button>
              );
            })}
          </div>
          {!user ? (
            <div className={styles.fieldHint}>
              Войдите в систему, чтобы добавить товар в корзину
            </div>
          ) : isStaff(user) ? (
            <div className={styles.fieldHint}>
              Оформление доступно только клиентам
            </div>
          ) : (
            <form className={styles.orderForm} onSubmit={handleSubmit}>
              <div>
                <label htmlFor="quantity-input">Количество, пар</label>
                <input
                  id="quantity-input"
                  inputMode="numeric"
                  className={`${styles.input} ${styles.qtyInput}`}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  disabled={!user}
                />
              </div>
              <button
                className={`${styles.btn} ${styles.btnPrimary}`}
                type="submit"
                disabled={selectedVariantId === null}
              >
                Добавить в корзину
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
