import { getErrorAction, type CoursePackResult } from "./course-pack-client";
import styles from "./demo.module.css";

export function ErrorNotice({ error, onPhoto, onReconnect, onProfile, onRetry, onDemo }: {
  error: Extract<CoursePackResult, { ok: false }>;
  onPhoto: () => void;
  onReconnect: () => void;
  onProfile: () => void;
  onRetry: () => void;
  onDemo: () => void;
}) {
  const action = getErrorAction(error.code);
  const primary = action === "photo" ? onPhoto : action === "reconnect" ? onReconnect : action === "profile" ? onProfile : onRetry;
  const label = action === "photo" ? "Revoir mes pages" : action === "reconnect" ? "Me reconnecter et réessayer" : action === "profile" ? "Créer mon personnage" : "Réessayer";
  return (
    <section className={styles.error} aria-label="Envoi du cours" role="alert">
      <p>{error.message}</p>
      <div className={styles.actions}>
        {action !== "demo" && <button type="button" className="fm-btn" onClick={primary}>{label}</button>}
        {(action === "demo" || action === "retry-or-demo" || action === "reconnect" || action === "profile") && <button type="button" className="fm-btn" onClick={onDemo}>Jouer le cours de démonstration</button>}
      </div>
    </section>
  );
}
