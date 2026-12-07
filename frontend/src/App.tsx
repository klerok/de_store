import "./App.css";
import Header from "./components/Header";
import Catalog from "./pages/Catalog";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";
import Login from "./pages/Login";
import ProductDetail from "./pages/Detail";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import NoticeBanner from "./components/NoticeBanner";
import { useState } from "react";
import { useCart } from "./hooks/useCart";
import { loadUser, saveUser } from "./utils/storage";
import { createOrder } from "./api/orders";
import type { DraftItem, Notice, User } from "./types";
import { isStaff } from "./utils/catalogLogic";

function ProductDetailRoute({
  user,
  onAddToDraft,
}: {
  user: User | null;
  onAddToDraft: (item: DraftItem) => void;
}) {
  const { id } = useParams();
  return <ProductDetail key={id} user={user} onAddToDraft={onAddToDraft} />;
}

function App() {
  const { addToDraft, draftItems, removeFromDraft, clearDraft } = useCart();
  const [user, setUser] = useState<User | null>(() => loadUser());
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
    clearDraft();
  }

  async function handleConfirm() {
    if (!user || isStaff(user) || draftItems.length === 0 || confirming) return;
    setConfirming(true);
    try {
      await createOrder(user.id, draftItems);
      clearDraft();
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
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route
            path="/product/:id"
            element={
              <ProductDetailRoute user={user} onAddToDraft={addToDraft} />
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
                confirming={confirming}
              />
            }
          />
          <Route
            path="/orders"
            element={
              user ? (
                <Orders key={user.id} user={user} />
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
