import type { DraftItem, User } from "../../types";
import { getItemsTotal } from "../../utils/catalogLogic";
import styles from "./styles/index.module.css";

interface CartProps {
  items: DraftItem[];
  user: User | null;
  onRemoveItem: (variantId: number) => void;
  onClear: () => void;
  onConfirm: () => void;
}

export default function Cart({
  items,
  user,
  onRemoveItem,
  onClear,
  onConfirm,
}: CartProps) {
  return (
    <>
      <section className={styles.panel}>
        <h2 className={styles.sectionTitle}>Корзина</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Модель</th>
              <th>Размер</th>
              <th>Количество</th>
              <th>Цена за шт.</th>
              <th>Сумма</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.variant_id}>
                <td>
                  {item.manufacturer_name} | {item.product_name}
                </td>
                <td>{item.size}</td>
                <td>{item.quantity}</td>
                <td>{item.unit_price}</td>
                <td>{item.quantity * item.unit_price}</td>
                <td className={styles.textRight}>
                  <button
                    className={`${styles.btn} ${styles.btnDanger}`}
                    onClick={() => onRemoveItem(item.variant_id)}
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={styles.actions}>
          <span className={styles.cartTotal}>
            Итого: {getItemsTotal(items)} ₽
          </span>
          {user && (
            <button
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={onConfirm}
            >
              Оформить заказ
            </button>
          )}
        </div>
      </section>
      <div className={styles.btnContainer}>
        <button className={`${styles.btn} ${styles.btnWarn}`} onClick={onClear}>
          Очистить корзину
        </button>
      </div>
    </>
  );
}
