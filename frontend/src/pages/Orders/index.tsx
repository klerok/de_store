import { useEffect, useState } from "react";
import type { Order, OrderStatus, User } from "../../types";
import styles from "./styles/index.module.css";
import OrderCard from "./components/OrderCard";
import { deleteOrder, getOrders, updateOrderStatus } from "../../api/orders";
import { isAdmin, isStaff } from "../../utils/catalogLogic";

interface OrdersProps {
  user: User;
}

export default function Orders({ user }: OrdersProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getOrders(user.id)
      .then((data) => {
        if (!cancelled) {
          setOrders(data);
          setError(null);
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Ошибка загрузки");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user.id]);

  const visibleOrders = [...orders].sort((a, b) => {
    if (a.order_date !== b.order_date) {
      return b.order_date.localeCompare(a.order_date);
    }
    return b.id - a.id;
  });

  async function handleCancelOrder(orderId: number) {
    try {
      const updated = await updateOrderStatus(user.id, orderId, "cancelled");
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось отменить заказ");
    }
  }

  async function handleStatus(orderId: number, status: OrderStatus) {
    try {
      const updated = await updateOrderStatus(user.id, orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось обновить статус");
    }
  }

  async function handleDelete(orderId: number) {
    try {
      await deleteOrder(user.id, orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось удалить заказ");
    }
  }

  if (loading) return <p className={styles.panel}>Загрузка...</p>;
  if (error) return <p className={styles.panel}>{error}</p>;

  return (
    <div>
      <section className={styles.panel}>
        <h2 className={styles.sectionTitle}>
          {isStaff(user) ? "Все заказы" : "Мои заказы"} ({visibleOrders.length})
        </h2>

        {visibleOrders.length === 0 ? (
          <p className={styles.panel}>Заказов пока нет</p>
        ) : (
          visibleOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              canManage={isStaff(user)}
              canDelete={isAdmin(user)}
              onCancelOrder={handleCancelOrder}
              onChangeStatus={handleStatus}
              onDeleteOrder={handleDelete}
            />
          ))
        )}
      </section>
    </div>
  );
}
