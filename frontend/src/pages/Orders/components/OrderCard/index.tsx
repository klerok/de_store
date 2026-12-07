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
  const [confirmDelete, setConfirmDelete] = useState(false);

  const status = order.status;
  const terminal = status === "completed" || status === "cancelled";
  const canCancel = !canManage && !terminal;
  const total = getItemsTotal(order.items);

  return (
    <section className={styles.panel}>
      <div className={styles.orderHead}>
        <div>
          <strong>{canManage ? `Заказ №${order.id}` : `Заказ`}</strong>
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
              disabled={terminal}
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
              onClick={() => setConfirmDelete(true)}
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
            message: canManage
              ? `Отменить заказ №${order.id}?`
              : `Отменить заказ от ${order.order_date}?`,
          }}
          onClose={() => setConfirmCancel(false)}
        >
          <button
            type="button"
            className={`${styles.btn} ${styles.btnDanger}`}
            onClick={() => {
              onCancelOrder(order.id);
              setConfirmCancel(false);
            }}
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

      {confirmDelete && (
        <NoticeBanner
          notice={{
            type: "warning",
            title: "Подтвердите действие",
            message: canManage
              ? `Удалить заказ №${order.id}? Это действие необратимо.`
              : `Удалить заказ от ${order.order_date}? Это действие необратимо.`,
          }}
          onClose={() => setConfirmDelete(false)}
        >
          <button
            type="button"
            className={`${styles.btn} ${styles.btnDanger}`}
            onClick={() => {
              onDeleteOrder(order.id);
              setConfirmDelete(false);
            }}
          >
            Да, удалить
          </button>
          <button
            type="button"
            className={styles.btn}
            onClick={() => setConfirmDelete(false)}
          >
            Отмена
          </button>
        </NoticeBanner>
      )}

      <OrderItemsTable items={order.items} />
    </section>
  );
}
