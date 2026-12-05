import { useState } from "react";
import type { Order, OrderStatus, User } from "../../types";
import styles from "./styles/index.module.css";
import OrderCard from "./components/OrderCard";

interface OrdersProps {
  orders: Order[];
  user: User;
  users: User[];
  onStartOrderForClient: (client: User) => void;
  onCancelOrder: (orderId: number) => void;
  onChangeStatus: (orderId: number, newStatus: OrderStatus) => void;
}

export default function Orders({
  orders,
  user,
  users,
  onStartOrderForClient,
  onCancelOrder,
  onChangeStatus,
}: OrdersProps) {
  const isStaff = user.role_code === "manager" || user.role_code === "admin";
  const clients = users.filter((user) => user.role_code === "client");
  const [selectedClientId, setSelectedClientId] = useState(
    clients.length > 0 ? String(clients[0].id) : ""
  );

  const visibleOrders = isStaff
    ? orders
    : orders
        .filter((o) => o.user_id === user.id)
        .slice()
        .sort((a, b) => {
          if (a.order_date !== b.order_date) {
            return b.order_date.localeCompare(a.order_date);
          }
          return b.id - a.id;
        });

  function handleCreateForClient() {
    const client = clients.find(
      (client) => String(client.id) === selectedClientId
    );
    if (!client) return;
    onStartOrderForClient(client);
  }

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
              onChange={(event) => setSelectedClientId(event.target.value)}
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
            onCancelOrder={onCancelOrder}
            onChangeStatus={onChangeStatus}
          />
        ))
      )}
    </div>
  );
}
