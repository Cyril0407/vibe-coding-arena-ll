import type { ReactNode } from "react";
import styles from "./app-screens.module.css";

/** Cadre commun des écrans de l'appli : retour, titre, contenu et actions du bas. */
export function AppPage({ screenId, title, back, children, footer }: {
  screenId: string;
  title: string;
  back?: { label: string; onClick: () => void };
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className={`flamel-screen ${styles.page}`} data-screen-id={screenId}>
      <header className={styles.header}>
        {back && <button type="button" className={styles.back} onClick={back.onClick}><span aria-hidden="true">‹</span> {back.label}</button>}
        <h1 className="fm-display">{title}</h1>
      </header>
      <div className={styles.body}>{children}</div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </section>
  );
}
