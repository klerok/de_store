import { useState } from "react";
import styles from "./styles/index.module.css";
import logo from "../../assets/logo.png";
import data from "../../data/mockData.json";

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const { companyName } = data.variantA;

  function handleLogin() {
    setIsLoggedIn(true);
  }

  function handleLogout() {
    setIsLoggedIn(false);
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <a href="/catalog">
            <img src={logo} alt="Логотип" />
          </a>
          <a href="/catalog">
            <span>{companyName}</span>
          </a>
        </div>
        <nav className={styles.nav}>
          {/* <span></span> */}
          <a className={styles.navLink} href="">
            Заказы
          </a>
          <a
            className={styles.navLink}
            href=""
            onClick={isLoggedIn ? handleLogout : handleLogin}
          >
            {isLoggedIn ? "Выйти" : "Войти"}
          </a>
        </nav>
      </div>
    </header>
  );
}
