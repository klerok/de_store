import styles from "./styles/index.module.css";
import logo from "../../assets/logo.png";
import { Link } from "react-router-dom";
import type { User } from "../../types";
import { isStaff } from "../../utils/catalogLogic";

interface HeaderProps {
  companyName: string;
  user: User | null;
  onLogout: () => void;
}

export default function Header({ companyName, user, onLogout }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.brand}>
          <Link to="/catalog">
            <img src={logo} alt="Логотип" />
          </Link>
          <Link to="/catalog" className={styles.navLink}>
            <span className={styles.brandTitle}>{companyName}</span>
          </Link>
        </div>
        <nav className={styles.nav}>
          {user && (
            <div className={styles.userBadge}>
              <div className={styles.userFio}>{user.full_name}</div>
              <div className={styles.userRole}>{user.role_name}</div>
            </div>
          )}

          {user && !isStaff(user) && (
            <Link to="/cart" className={styles.navLink}>
              Корзина
            </Link>
          )}

          <Link to={user ? "/orders" : "/login"} className={styles.navLink}>
            Заказы
          </Link>
          {user ? (
            <button
              className={`${styles.btn} ${styles.btnPrimary}`}
              onClick={onLogout}
            >
              Выйти
            </button>
          ) : (
            <Link to="/login" className={styles.navLink}>
              Войти
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
