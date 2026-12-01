import "./App.css";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import data from "./data/mockData.json";
import type { Product, User } from "./types";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import { useState } from "react";

function App() {
  const { products, categories, orders, companyName } = data.variantA;
  const [user, setUser] = useState<User | null>(null);
  const users = data.variantA.users as User[];

  function handleLogin(nextUser: User) {
    setUser(nextUser);
  }

  function handleLogout() {
    setUser(null);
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
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
