import { useState } from "react";
import type { User } from "../../types";
import styles from "./styles/index.module.css";
import { useNavigate } from "react-router-dom";

const DEMO_LOGINS = ["client1", "manager1", "admin1"];

interface LoginProps {
  users: User[];
  onLogin: (nextUser: User) => void;
}

export default function Login({ users, onLogin }: LoginProps) {
  const [login, setLogin] = useState<string>("");
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = users.find((user) => user.login === login.trim());
    if (!found) {
      setError("Неверный логин");
      return;
    }
    onLogin(found);
    navigate("/catalog");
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
          className={`${styles.btn} ${styles.btnPrimary} ${styles.loginSubmit} `}
          type="submit"
        >
          Войти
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
