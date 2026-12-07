import { useState } from "react";
import type { User } from "../../types";
import styles from "./styles/index.module.css";
import { useNavigate } from "react-router-dom";
import { loginByUsername } from "../../api/auth";

const DEMO_LOGINS = ["client1", "manager1", "admin1"];

interface LoginProps {
  onLogin: (nextUser: User) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [login, setLogin] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (!login.trim()) {
      setError("Укажите логин");
      return;
    }

    setLoading(true);
    try {
      const next = await loginByUsername(login.trim());
      onLogin(next);
      navigate("/catalog");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Не удалось войти");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`${styles.panel} ${styles.loginBox}`}>
      <div className={styles.pageBar}>
        <h1>Вход в систему</h1>
        <button
          className={styles.btn}
          type="button"
          onClick={() => navigate("/catalog")}
        >
          Назад
        </button>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <label htmlFor="login-input">
          <strong>Логин</strong>
        </label>
        {error && (
          <div className={`${styles.fieldHint} ${styles.noticeError}`}>
            {error}
          </div>
        )}
        <input
          id="login-input"
          className={styles.input}
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          placeholder="Например: client1"
          autoFocus
        />
        <button
          className={`${styles.btn} ${styles.btnPrimary}`}
          type="submit"
          disabled={loading}
        >
          {loading ? "Вход..." : "Войти"}
        </button>
      </form>

      <div className={styles.fieldHint}>Тестовые логины:</div>
      <div className={styles.hintLogins}>
        {DEMO_LOGINS.map((l) => (
          <button
            key={l}
            className={styles.btn}
            type="button"
            onClick={() => setLogin(l)}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
