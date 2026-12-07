import { useState } from "react";
import NoticeBanner from "../../../../components/NoticeBanner";
import OrderItemsTable from "../../../../components/OrderItemsTable";
import { getItemsTotal } from "../../../../utils/catalogLogic";
import type { Order, OrderStatus } from "../../../../types";
import styles from "./styles/index.module.css";

const STATUS_LABELS: Record<OrderStatus, string> = {
  new: "Новый",
  pending: "В обработке",
  completed: "Выполнен",
  cancelled: "Отменён",
};

interface OrderCardProps {
  order: Order;
  canManage: boolean;
  onCancelOrder: (orderId: number) => void;
  onChangeStatus?: (orderId: number, status: OrderStatus) => void;
  canDelete: boolean;
  onDeleteOrder: (orderId: number) => void;
}

export default function OrderCard({
  order,
  canManage,
  onCancelOrder,
  onChangeStatus,
  canDelete,
  onDeleteOrder,
}: OrderCardProps) {
  const [confirmCancel, setConfirmCancel] = useState(false);

  const status: OrderStatus = (order.status as OrderStatus) ?? "new";
  const canCancel = status !== "completed" && status !== "cancelled";
  const total = getItemsTotal(order.items);

  function handleConfirmCancel() {
    onCancelOrder(order.id);
    setConfirmCancel(false);
  }

  return (
    <section className={styles.panel}>
      <div className={styles.orderHead}>
        <div>
          <strong>Заказ №{order.id}</strong>
          {canManage && (
            <div className={styles.muted}>Клиент: {order.client_full_name}</div>
          )}
        </div>

        <div>
          <span className={styles.muted}>Дата: {order.order_date}</span>
          <span className={styles.summary}>Итого: {total} ₽</span>

          {canManage ? (
            <select
              aria-label="status"
              value={status}
              className={styles.select}
              onChange={(event) =>
                onChangeStatus?.(order.id, event.target.value as OrderStatus)
              }
            >
              {(Object.keys(STATUS_LABELS) as OrderStatus[]).map((key) => (
                <option key={key} value={key}>
                  {STATUS_LABELS[key]}
                </option>
              ))}
            </select>
          ) : (
            <span className={styles.status}>
              Статус: {STATUS_LABELS[status]}
            </span>
          )}

          {canCancel && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnDanger}`}
              onClick={() => setConfirmCancel(true)}
            >
              Отменить заказ
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              className={`${styles.btn} ${styles.btnDanger}`}
              onClick={() => onDeleteOrder(order.id)}
            >
              Удалить заказ
            </button>
          )}
        </div>
      </div>

      {confirmCancel && (
        <NoticeBanner
          notice={{
            type: "warning",
            title: "Подтвердите действие",
            message: `Вы уверены, что хотите отменить заказ №${order.id}?`,
          }}
          onClose={() => setConfirmCancel(false)}
        >
          <button
            type="button"
            className={`${styles.btn} ${styles.btnDanger}`}
            onClick={handleConfirmCancel}
          >
            Да, отменить
          </button>
          <button
            type="button"
            className={styles.btn}
            onClick={() => setConfirmCancel(false)}
          >
            Отмена
          </button>
        </NoticeBanner>
      )}

      <OrderItemsTable items={order.items} />
    </section>
  );
}
