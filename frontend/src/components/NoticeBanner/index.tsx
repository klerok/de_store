import { useEffect, type ReactNode } from "react";
import type { Notice } from "../../types";
import styles from "./styles/index.module.css";

interface NoticeBannerProps {
  notice: Notice;
  onClose?: () => void;
  children?: ReactNode;
}

export default function NoticeBanner({
  notice,
  onClose,
  children,
}: NoticeBannerProps) {
  useEffect(() => {
    if (!onClose) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const typeClass =
    notice.type === "error"
      ? styles.error
      : notice.type === "warning"
      ? styles.warning
      : styles.info;

  return (
    <div
      className={styles.overlay}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`${styles.modal} ${typeClass}`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.header}>
          <strong className={styles.title}>{notice.title}</strong>
          {onClose && (
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Закрыть"
            >
              ✕
            </button>
          )}
        </div>
        <p className={styles.message}>{notice.message}</p>
        {children && <div className={styles.actions}>{children}</div>}
      </div>
    </div>
  );
}
