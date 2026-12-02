import "./App.css";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import data from "./data/mockData.json";
import type { Product, User } from "./types";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import { useState } from "react";
import { useParams } from "react-router-dom";
import ProductDetail from "./pages/Detail";
import { enrichProduct } from "./utils/catalogLogic";
import { useCart } from "./hooks/useCart";


function App() {
  const { products, categories, orders, companyName } = data.variantA;
  const {addToDraft} = useCart()
  const [user, setUser] = useState<User | null>(null);
  const users = data.variantA.users as User[];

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
    return <ProductDetail product={enriched} user={user} onAddToDraft={addToDraft}/>;
  }

  return (
    <BrowserRouter>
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
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
