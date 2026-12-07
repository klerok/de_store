import "./App.css";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import ProductDetail from "./pages/Detail";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import NoticeBanner from "./components/NoticeBanner";
import { useState } from "react";
import { useCart } from "./hooks/useCart";
import { loadUser, saveUser } from "./utils/storage";
import { createOrder } from "./api/orders";
import type { Notice, User } from "./types";

function App() {
  // const { categories, companyName } = data.variantA;
  // const users = data.variantA.users as User[];
  // const [orders, setOrders] = useState<Order[]>(
  //   data.variantA.orders.map((o) => ({ ...o, status: "new" }))
  // );
  // const [products, setProducts] = useState<Product[]>(
  //   data.variantA.products as Product[]
  // );

  // function handleStartOrderForClient(client: User) {
  //   setTargetClient(client);
  //   navigate("/catalog");
  // }

  // function handleChangeStatus(orderId: number, newStatus: OrderStatus) {
  //   setOrders((prev) =>
  //     prev.map((order) =>
  //       order.id === orderId ? { ...order, status: newStatus } : order
  //     )
  //   );
  // }

  // function handleCancelOrder(orderId: number) {
  //   handleChangeStatus(orderId, "cancelled");
  // }

  // function handleResetTargetClient() {
  //   setTargetClient(null);
  // }

  const { addToDraft, draftItems, removeFromDraft, clearDraft } = useCart();
  const [user, setUser] = useState<User | null>(() => loadUser());
  const [targetClient, setTargetClient] = useState<User | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [confirming, setConfirming] = useState(false);
  const navigate = useNavigate();

  function handleLogin(nextUser: User) {
    setUser(nextUser);
    saveUser(nextUser);
  }

  function handleLogout() {
    setUser(null);
    saveUser(null);
    setTargetClient(null);
    clearDraft();
  }

  async function handleConfirm() {
    if (!user || draftItems.length === 0 || confirming) return;
    setConfirming(true);
    try {
      await createOrder(user.id, draftItems, targetClient?.id);
      clearDraft();
      setTargetClient(null);
      setNotice({ type: "info", title: "Готово", message: "Заказ оформлен" });
      navigate("/catalog");
    } catch (error) {
      setNotice({
        type: "error",
        title: "Ошибка",
        message:
          error instanceof Error ? error.message : "Не удалось оформить заказ",
      });
    } finally {
      setConfirming(false);
    }
  }

  return (
    <>
      <Header
        companyName="ООО «СтепМаркет»"
        user={user}
        onLogout={handleLogout}
      />
      <main>
        {notice && (
          <NoticeBanner notice={notice} onClose={() => setNotice(null)} />
        )}
        <Routes>
          <Route path="/" element={<Navigate to="/catalog" replace />} />
          <Route path="/catalog" element={<Catalog user={user} />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route
            path="/product/:id"
            element={<ProductDetail user={user} onAddToDraft={addToDraft} />}
          />
          <Route
            path="/cart"
            element={
              <Cart
                items={draftItems}
                user={user}
                targetClient={targetClient}
                onRemoveItem={removeFromDraft}
                onClear={clearDraft}
                onConfirm={handleConfirm}
                confirming={confirming}
                onResetTargetClient={() => setTargetClient(null)}
              />
            }
          />
          <Route
            path="/orders"
            element={
              user ? (
                <Orders
                  user={user}
                  onStartOrderForClient={(c) => {
                    setTargetClient(c);
                    navigate("/catalog");
                  }}
                />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </main>
    </>
  );
}
export default App;
