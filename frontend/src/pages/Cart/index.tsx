import { useState } from "react";
import { Link } from "react-router-dom";
import NoticeBanner from "../../components/NoticeBanner";
import OrderItemsTable from "../../components/OrderItemsTable";
import type { DraftItem, User } from "../../types";
import { getItemsTotal } from "../../utils/catalogLogic";
import styles from "./styles/index.module.css";

type PendingCartAction =
  | { type: "item"; variantId: number; label: string }
  | { type: "clear" };

interface CartProps {
  items: DraftItem[];
  user: User | null;
  targetClient: User | null;
  confirming: boolean;
  onResetTargetClient: () => void;
  onRemoveItem: (variantId: number) => void;
  onClear: () => void;
  onConfirm: () => void;
}

export default function Cart({
  items,
  user,
  targetClient,
  confirming,
  onResetTargetClient,
  onRemoveItem,
  onClear,
  onConfirm,
}: CartProps) {
  const [pendingAction, setPendingAction] = useState<PendingCartAction | null>(
    null
  );

  function handleRequestRemove(variantId: number) {
    const item = items.find((i) => i.variant_id === variantId);
    const label = item
      ? `«${item.product_name}» (размер ${item.size})`
      : "выбранный товар";
    setPendingAction({ type: "item", variantId, label });
  }

  function handleConfirmPending() {
    if (!pendingAction) return;
    if (pendingAction.type === "item") {
      onRemoveItem(pendingAction.variantId);
    } else {
      onClear();
    }
    setPendingAction(null);
  }

  return (
    <>
      {targetClient && (
        <div className={styles.targetClientBanner}>
          <span>
            Оформление заказа для клиента:{" "}
            <strong>{targetClient.full_name}</strong>
          </span>
          <button
            type="button"
            className={styles.btn}
            onClick={onResetTargetClient}
          >
            Сбросить
          </button>
        </div>
      )}

      <section className={styles.panel}>
        <h2 className={styles.sectionTitle}>Корзина</h2>

        {pendingAction && (
          <NoticeBanner
            notice={{
              type: "warning",
              title: "Подтвердите действие",
              message:
                pendingAction.type === "item"
                  ? `Удалить ${pendingAction.label} из корзины?`
                  : "Очистить корзину и удалить все товары?",
            }}
            onClose={() => setPendingAction(null)}
          >
            <button
              type="button"
              className={`${styles.btn} ${styles.btnDanger}`}
              onClick={handleConfirmPending}
            >
              {pendingAction.type === "item" ? "Да, удалить" : "Да, очистить"}
            </button>
            <button
              type="button"
              className={styles.btn}
              onClick={() => setPendingAction(null)}
            >
              Отмена
            </button>
          </NoticeBanner>
        )}

        {items.length === 0 ? (
          <div>
            <p>Корзина пуста</p>
            <Link to="/catalog" className={styles.btn}>
              Перейти в каталог
            </Link>
          </div>
        ) : (
          <>
            <OrderItemsTable items={items} onRemoveItem={handleRequestRemove} />
            <div className={styles.actions}>
              <span className={styles.cartTotal}>
                Итого: {getItemsTotal(items)} ₽
              </span>
              {user && (
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnPrimary}`}
                  onClick={onConfirm}
                  disabled={confirming}
                >
                  {confirming ? "Оформление заказа..." : "Оформить заказ"}
                </button>
              )}
            </div>
          </>
        )}
      </section>

      {items.length > 0 && (
        <div className={styles.btnContainer}>
          <button
            type="button"
            className={`${styles.btn} ${styles.btnWarn}`}
            onClick={() => setPendingAction({ type: "clear" })}
          >
            Очистить корзину
          </button>
        </div>
      )}
    </>
  );
}
