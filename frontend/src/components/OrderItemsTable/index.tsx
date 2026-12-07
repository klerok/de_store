import type { DraftItem } from "../../types";
import styles from "./styles/index.module.css";

interface OrderItemsTableProps {
  items: DraftItem[];
  onRemoveItem?: (variantId: number) => void;
}

export default function OrderItemsTable({
  items,
  onRemoveItem,
}: OrderItemsTableProps) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th>Модель</th>
          <th>Размер</th>
          <th>Количество</th>
          <th>Цена за шт.</th>
          <th>Сумма</th>
          {onRemoveItem && <th />}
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
            <td>{item.unit_price} ₽</td>
            <td>{item.quantity * item.unit_price} ₽</td>
            {onRemoveItem && (
              <td className={styles.textRight}>
                <button
                  className={`${styles.btn} ${styles.btnDanger}`}
                  onClick={() => onRemoveItem(item.variant_id)}
                >
                  Удалить
                </button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
