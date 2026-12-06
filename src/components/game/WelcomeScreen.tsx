import { getCharacter, worldAsset, type WorldConfig } from "@/worlds";
import styles from "./app-screens.module.css";

/** Premier lancement aux couleurs de Flamel ; ensuite, Flamel accueille dans l'univers choisi. */
export function WelcomeScreen({ world, returning, onStart, onResume, onChangeWorld }: {
  world: WorldConfig;
  returning: boolean;
  onStart: () => void;
  onResume: () => void;
  onChangeWorld: () => void;
}) {
  const flamel = getCharacter("flamel", world);
  return (
    <section className={`flamel-screen ${styles.page}`} data-screen-id="bienvenue">
      <div className={`${styles.body} ${styles.welcome}`}>
        {returning
          // eslint-disable-next-line @next/next/no-img-element
          ? <img className={`${styles.welcomePortrait} ${world.style === "pixel" ? styles.pixel : ""}`} src={flamel.sprite} width={flamel.width} height={flamel.height} alt={flamel.name} />
          // eslint-disable-next-line @next/next/no-img-element
          : <img className={styles.welcomeLogo} src="/worlds/branding/flamel-logo-small.webp" width={256} height={233} alt="Flamel, les quêtes du savoir" />}
        <span className={styles.small}>Apprendre · S’orienter · Se former</span>
        <h1 className="fm-display">Chaque savoir<br />ouvre un monde.</h1>
        <p>Tes cours deviennent des aventures.</p>
        {returning && <div className={styles.menuWorld}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={world.style === "pixel" ? styles.pixel : undefined} src={worldAsset(world, world.icon)} alt="" />
          <span className={styles.small}>Ton univers<br /><strong>{world.name}</strong></span>
        </div>}
      </div>
      <footer className={styles.footer}>
        {returning
          ? <button type="button" className={styles.primary} onClick={onResume}>Retrouver mon espace</button>
          : <button type="button" className={styles.primary} onClick={onStart}>Commencer</button>}
        {returning && <button type="button" className={styles.textLink} onClick={onChangeWorld}>Changer d’univers</button>}
      </footer>
    </section>
  );
}
