import "./App.css";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import data from "./data/mockData.json";
import type { Order, Product, User } from "./types";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import Login from "./pages/Login";
import { useState } from "react";
import { useParams } from "react-router-dom";
import ProductDetail from "./pages/Detail";
import { enrichProduct } from "./utils/catalogLogic";
import { useCart } from "./hooks/useCart";
import Cart from "./pages/Cart";

function App() {
  const { categories, companyName } = data.variantA;
  const { addToDraft, draftItems, removeFromDraft, clearDraft } = useCart();
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>(data.variantA.orders);
  const [products, setProducts] = useState<Product[]>(
    data.variantA.products as Product[]
  );
  const users = data.variantA.users as User[];
  const navigate = useNavigate();

  function handleLogin(nextUser: User) {
    setUser(nextUser);
  }

  function handleLogout() {
    setUser(null);
  }

  function ProductDetailRoute() {
    const { id } = useParams();
    const product = (products as Product[]).find((p) => p.id === Number(id));
    const enriched = product
      ? enrichProduct(product, categories, orders)
      : undefined;
    return (
      <ProductDetail product={enriched} user={user} onAddToDraft={addToDraft} />
    );
  }

  function handleConfirm() {
    if (!user || draftItems.length === 0) return;
    const newOrder: Order = {
      id: orders.length + 1,
      user_id: user.id,
      client_full_name: user.full_name,
      order_date: new Date().toISOString(),
      items: draftItems.map((item, index) => ({
        id: Date.now() + index,
        ...item,
      })),
    };
    setOrders((prev) => [newOrder, ...prev]);
    clearDraft();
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
                products={products as Product[]}
                categories={categories}
                orders={orders}
              />
            }
          />
          <Route
            path="/login"
            element={<Login users={users} onLogin={handleLogin} />}
          />
          <Route path="/product/:id" element={<ProductDetailRoute />} />
          <Route
            path="/cart"
            element={
              <Cart
                items={draftItems}
                user={user}
                onRemoveItem={removeFromDraft}
                onClear={clearDraft}
                onConfirm={handleConfirm}
              />
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default App;
