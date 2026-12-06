"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import { PhoneRelay } from "./PhoneRelay";
import styles from "./capture.module.css";

interface PhotoScreenProps {
  pages: File[];
  onPagesChange: (pages: File[]) => void;
  onSubmit: () => void;
  onDemo: () => void;
  busy?: boolean;
  demoMode?: boolean;
  /** Mode réel : un QR code relie un téléphone à cet écran, sur grand écran ou dans la présentation. */
  relay?: { worldId: string; onPhoto: (file: File) => void };
}

const isPdfFile = (file: File) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);

const noSubscription = () => () => {};
/** Ordinateur ou téléphone de la présentation : le QR code y a du sens, pas sur le téléphone de l'élève. */
const isLargeScreen = () => window.self !== window.top || window.matchMedia("(pointer: fine)").matches;

/** La dernière page prise, en grand dans le viseur. */
function LastPage({ file }: { file: File }) {
  const view = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!view.current) return;
    const url = URL.createObjectURL(file);
    view.current.style.backgroundImage = `url("${url}")`;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <span ref={view} className={styles.lastPage} />;
}

function PageThumbnail({ file, index, onRemove }: { file: File; index: number; onRemove: () => void }) {
  const preview = useRef<HTMLSpanElement>(null);
  const isPdf = isPdfFile(file);

  useEffect(() => {
    if (isPdf || !preview.current) return;
    const url = URL.createObjectURL(file);
    preview.current.style.backgroundImage = `url("${url}")`;
    return () => URL.revokeObjectURL(url);
  }, [file, isPdf]);

  return (
    <li className={styles.pageThumbnail}>
      <span ref={preview} className={`cam-thumb ${styles.thumbnailImage}`} aria-hidden="true">{isPdf ? "PDF" : index + 1}</span>
      <span className={styles.pageName} title={file.name}>Page {index + 1}</span>
      <button type="button" className={styles.removePage} onClick={onRemove} aria-label={`Supprimer la page ${index + 1} : ${file.name}`}>×</button>
    </li>
  );
}

export function PhotoScreen({ pages, onPagesChange, onSubmit, onDemo, busy = false, demoMode = false, relay }: PhotoScreenProps) {
  const camera = useRef<HTMLInputElement>(null);
  const importer = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const largeScreen = useSyncExternalStore(noSubscription, isLargeScreen, () => false);

  function addPages(event: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (selected.length === 0) return;
    const next = [...pages, ...selected];
    const pdfs = next.filter(isPdfFile);
    if (next.some((file) => file.size === 0)) {
      setError("Cette page est vide. Essaie une autre photo ou un autre fichier.");
    } else if (pdfs.length > 0 && next.length > 1) {
      setError("Choisis un seul PDF ou jusqu’à 10 photos. Supprime les pages prises pour changer de format.");
    } else if (next.length > 10) {
      setError("10 photos au maximum pour une aventure. Retire une page avant d’en ajouter.");
    } else if (next.some((file) => !file.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif|avif|pdf)$/i.test(file.name) && file.type !== "application/pdf")) {
      setError("Choisis une photo ou un PDF pour ton cours.");
    } else if (pdfs.some((file) => file.size > 4 * 1024 * 1024)) {
      setError("Le PDF doit faire 4 Mo au plus. Choisis un PDF plus léger ou photographie ses pages.");
    } else {
      setError("");
      onPagesChange(next);
    }
  }

  const lastPage = pages.at(-1);
  const full = pages.length >= 10 || pages.some(isPdfFile);
  const status = pages.length === 0
    ? "Cadre toute la page, bien éclairée."
    : full ? "Prêt à envoyer." : "";

  return (
    <section className={`flamel-screen cam ${styles.camera}`} data-screen-id="photo" aria-labelledby="capture-title">
      <header className="cam-top">
        <span className="cam-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3" /></svg></span>
        <h1 id="capture-title">Photographie ton cours</h1>
        <button type="button" className="cam-icon" aria-label="Conseils pour la photo" aria-expanded={showHelp} aria-controls="capture-help" onClick={() => setShowHelp(!showHelp)}>?</button>
      </header>
      <input ref={camera} className={styles.hiddenInput} type="file" accept="image/*,application/pdf" capture="environment" multiple onChange={addPages} aria-label="Prendre les pages en photo" disabled={busy || full} />
      <input ref={importer} className={styles.hiddenInput} type="file" accept="image/*,application/pdf" multiple onChange={addPages} aria-label="Importer les pages du cours" disabled={busy || full} />
      <div className="cam-view" aria-hidden="true">
        <div className="cam-paper"><b>Ton prochain savoir</b><div className="line" /><div className="line" /><div className="line short" /><svg viewBox="0 0 92 62"><path d="M20 6h37l15 15v35H20zM57 6v15h15M30 31h30M30 39h30M30 47h20" /></svg><div className="line" /><div className="line short" /></div>
        <div className="cam-frame"><i /><i /><i /><i /></div>
        {lastPage && !isPdfFile(lastPage) && <LastPage file={lastPage} />}
        {pages.length > 0 && <span className="cam-chip">{pages.length}/10</span>}
      </div>
      {relay && largeScreen && !busy && !full && <PhoneRelay worldId={relay.worldId} compact={pages.length > 0} onPhoto={relay.onPhoto} onSubmit={onSubmit} />}
      {status && <p className="cam-status" aria-live="polite">{status}</p>}
      {showHelp && <p id="capture-help" className={styles.help}>Cadre la page entière, à plat, bien éclairée et sans reflets. Le bouton rond ouvre l’appareil photo. Choisis jusqu’à 10 photos ou un seul PDF, 4 Mo au total.</p>}
      {pages.length === 0 && <p className={styles.privacy}>Pas de nom ni de visage sur la photo.</p>}
      {error && <p role="alert" className={styles.captureError}>{error}</p>}
      {pages.length > 0 && <ul className="cam-pages" aria-label="Pages prises">
        {pages.map((file, index) => <PageThumbnail key={`${file.name}-${file.lastModified}-${index}`} file={file} index={index} onRemove={() => { setError(""); onPagesChange(pages.filter((_, pageIndex) => pageIndex !== index)); }} />)}
      </ul>}
      <div className="cam-controls">
        <button type="button" className="cam-side" onClick={() => importer.current?.click()} disabled={busy || full}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v4h16v-4" /></svg>Importer<small>Photo ou PDF</small></button>
        <button type="button" className="cam-shutter" aria-label="Prendre la photo de la page" onClick={() => camera.current?.click()} disabled={busy || full} />
        {!demoMode && <button type="button" className={`cam-send ${pages.length === 0 ? "is-off" : ""}`} disabled={pages.length === 0 || busy} onClick={onSubmit}>Envoyer{pages.length > 1 ? ` ${pages.length} pages` : ""}</button>}
      </div>
      {demoMode
        ? <button type="button" className={`${styles.primary} ${styles.demoPrimary}`} onClick={onDemo} disabled={busy}>Essayer avec le cours de démonstration</button>
        : <button type="button" className={styles.demoLink} onClick={onDemo} disabled={busy}>Essayer le cours de démonstration</button>}
    </section>
  );
}
