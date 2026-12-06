import styles from "./demo.module.css";

/** The photo shows an object instead of a course (D-027): the student chooses to play on it or to take another photo. */
export function ObjectQuestion({ objectName, onAccept, onRefuse }: {
  objectName: string;
  onAccept: () => void;
  onRefuse: () => void;
}) {
  return (
    <section className={styles.resume} data-screen-id="object" aria-labelledby="object-title">
      <h1 id="object-title" className="fm-display">Ceci n’est pas un cours, mais {objectName}.</h1>
      <p>Veux-tu quand même partir à l’aventure ?</p>
      <div className={styles.actions}>
        <button type="button" className="fm-btn fm-btn-primary" onClick={onAccept}>Partir à l’aventure</button>
        <button type="button" className="fm-btn" onClick={onRefuse}>Reprendre une photo</button>
      </div>
    </section>
  );
}
