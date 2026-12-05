import "./App.css";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import data from "./data/mockData.json";
import type { Order, OrderStatus, Product, User } from "./types";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import { useState } from "react";
import ProductDetail from "./pages/Detail";
import { useCart } from "./hooks/useCart";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";

function App() {
  const { categories, companyName } = data.variantA;
  const users = data.variantA.users as User[];

  const { addToDraft, draftItems, removeFromDraft, clearDraft } = useCart();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>(
    data.variantA.orders.map((o) => ({ ...o, status: "new" }))
  );
  const [products, setProducts] = useState<Product[]>(
    data.variantA.products as Product[]
  );
  const [targetClient, setTargetClient] = useState<User | null>(null);
  const navigate = useNavigate();

  function handleLogin(nextUser: User) {
    setUser(nextUser);
  }

  function handleLogout() {
    setUser(null);
    setTargetClient(null);
    clearDraft();
  }

  function handleStartOrderForClient(client: User) {
    setTargetClient(client);
    navigate("/catalog");
  }

  function handleChangeStatus(orderId: number, newStatus: OrderStatus) {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
  }

  function handleCancelOrder(orderId: number) {
    handleChangeStatus(orderId, "cancelled");
  }

  function handleResetTargetClient() {
    setTargetClient(null);
  }

  function handleConfirm() {
    if (!user || draftItems.length === 0) return;

    const isStaff = user.role_code === "manager" || user.role_code === "admin";
    const orderOwner = isStaff && targetClient ? targetClient : user;

    const newOrder: Order = {
      id: orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1,
      user_id: orderOwner.id,
      client_full_name: orderOwner.full_name,
      order_date: new Date().toISOString().slice(0, 10),
      status: "new",
      items: draftItems.map((item, index) => ({
        id: Date.now() + index,
        ...item,
      })),
    };

    setProducts((prev) =>
      prev.map((product) => ({
        ...product,
        variants: product.variants.map((variant) => {
          const ordered = draftItems.find(
            (item) => item.variant_id === variant.id
          );
          return ordered
            ? {
                ...variant,
                quantity: Math.max(0, variant.quantity - ordered.quantity),
              }
            : variant;
        }),
      }))
    );

    setOrders((prev) => [newOrder, ...prev]);
    clearDraft();
    setTargetClient(null);
    navigate("/catalog");
  }

  return (
    <>
      <Header companyName={companyName} user={user} onLogout={handleLogout} />
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/catalog" replace />} />
          <Route
            path="/catalog"
            element={
              <Catalog
                products={products}
                categories={categories}
                orders={orders}
              />
            }
          />
          <Route
            path="/login"
            element={<Login users={users} onLogin={handleLogin} />}
          />
          <Route
            path="/product/:id"
            element={
              <ProductDetail
                products={products}
                categories={categories}
                orders={orders}
                user={user}
                onAddToDraft={addToDraft}
              />
            }
          />
          <Route
            path="/cart"
            element={
              <Cart
                items={draftItems}
                user={user}
                onRemoveItem={removeFromDraft}
                onClear={clearDraft}
                onConfirm={handleConfirm}
                targetClient={targetClient}
                onResetTargetClient={handleResetTargetClient}
              />
            }
          />
          <Route
            path="/orders"
            element={
              user ? (
                <Orders
                  orders={orders}
                  user={user}
                  users={users}
                  onStartOrderForClient={handleStartOrderForClient}
                  onCancelOrder={handleCancelOrder}
                  onChangeStatus={handleChangeStatus}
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
