import { useEffect, useState } from "react";
import type { Order, OrderStatus, User } from "../../types";
import styles from "./styles/index.module.css";
import OrderCard from "./components/OrderCard";
import { deleteOrder, getOrders, updateOrderStatus } from "../../api/orders";
import { getUsers } from "../../api/users";

interface OrdersProps {
  user: User;
  onStartOrderForClient: (client: User) => void;
}

export default function Orders({ user, onStartOrderForClient }: OrdersProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<User[]>([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isStaff = user.role_code === "manager" || user.role_code === "admin";
  const isAdmin = user.role_code === "admin";

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    getOrders(user.id)
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : "Ошибка загрузки");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    if (isStaff) {
      getUsers(user.id)
        .then((list) => {
          if (cancelled) return;
          const onlyClients = list.filter((u) => u.role_code === "client");
          setClients(onlyClients);
          if (onlyClients.length > 0) {
            setSelectedClientId(String(onlyClients[0].id));
          }
        })
        .catch(() => {
          if (!cancelled) setClients([]);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [user.id, isStaff]);

  const visibleOrders = [...orders].sort((a, b) => {
    if (a.order_date !== b.order_date) {
      return b.order_date.localeCompare(a.order_date);
    }
    return b.id - a.id;
  });

  async function handleCancelOrder(orderId: number) {
    const updated = await updateOrderStatus(user.id, orderId, "cancelled");
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
  }

  async function handleStatus(orderId: number, status: OrderStatus) {
    const updated = await updateOrderStatus(user.id, orderId, status);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
  }

  async function handleDelete(orderId: number) {
    await deleteOrder(user.id, orderId);
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  }

  function handleCreateForClient() {
    const client = clients.find((c) => String(c.id) === selectedClientId);
    if (!client) return;
    onStartOrderForClient(client);
  }

  if (loading) return <p className={styles.panel}>Загрузка...</p>;
  if (error) return <p className={styles.panel}>{error}</p>;

  return (
    <div>
      {isStaff && (
        <section className={styles.panel}>
          <h2 className={styles.sectionTitle}>Управление заказами</h2>
          <div className={styles.createBar}>
            <select
              aria-label="Выбор клиента"
              className={styles.select}
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
            >
              {clients.map((client) => (
                <option key={client.id} value={String(client.id)}>
                  {client.full_name}
                </option>
              ))}
            </select>
            <button
              type="button"
              className={`${styles.btn} ${styles.btnPrimary}`}
              disabled={!selectedClientId}
              onClick={handleCreateForClient}
            >
              Создать заказ
            </button>
          </div>
        </section>
      )}

      <h2 className={styles.sectionTitle}>
        {isStaff ? "Все заказы" : "Мои заказы"} ({visibleOrders.length})
      </h2>

      {visibleOrders.length === 0 ? (
        <p className={styles.panel}>Заказов пока нет</p>
      ) : (
        visibleOrders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            canManage={isStaff}
            canDelete={isAdmin}
            onCancelOrder={handleCancelOrder}
            onChangeStatus={handleStatus}
            onDeleteOrder={handleDelete}
          />
        ))
      )}
    </div>
  );
}
