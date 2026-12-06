import { getCharacter, worldAsset, type WorldConfig } from "@/worlds";
import { AppPage } from "./AppPage";
import { MenuIcon, type MenuIconName } from "./MenuIcon";
import type { DemoScreen } from "./demo-screens";
import styles from "./app-screens.module.css";

type MenuTarget = Extract<DemoScreen, "scan" | "flamel" | "orientation" | "village" | "player" | "tutorial" | "worlds" | "welcome">;

const LINKS: readonly { target: MenuTarget; icon: MenuIconName; label: string }[] = [
  { target: "village", icon: "map", label: "Reprendre l’aventure" },
  { target: "player", icon: "profile", label: "Mon profil" },
  { target: "tutorial", icon: "replay", label: "Revoir le tutoriel" },
];

/** Menu général : réviser, parler aux deux guides, puis les liens secondaires. */
export function MainMenuScreen({ world, nickname, onOpen }: {
  world: WorldConfig;
  nickname: string;
  onOpen: (target: MenuTarget) => void;
}) {
  const pixel = world.style === "pixel" ? styles.pixel : "";
  const guides = [
    { target: "flamel" as const, character: getCharacter("flamel", world), detail: "Mes progrès" },
    { target: "orientation" as const, character: getCharacter("sybille", world), detail: "Mon orientation" },
  ];
  return (
    <AppPage screenId="menu" title={`Bonjour ${nickname}`} back={{ label: "Accueil", onClick: () => onOpen("welcome") }}>
      <div className={`${styles.window} ${styles.menuWorld}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={pixel} src={worldAsset(world, world.icon)} alt="" />
        <div>
          <h2>{world.name}</h2>
          <button type="button" className={styles.textLink} onClick={() => onOpen("worlds")}>Changer d’univers</button>
        </div>
      </div>
      <button type="button" className={styles.primary} onClick={() => onOpen("scan")}>Réviser un cours</button>
      <div className={styles.guides}>
        {guides.map(({ target, character, detail }) => (
          <button key={target} type="button" className={styles.guide} onClick={() => onOpen(target)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={pixel} src={character.sprite} width={character.width} height={character.height} alt="" />
            <strong>{character.name}</strong>
            <small>{detail}</small>
          </button>
        ))}
      </div>
      <nav className={styles.rows} aria-label="Menu général">
        {LINKS.map((link) => (
          <button key={link.target} type="button" className={styles.row} onClick={() => onOpen(link.target)}>
            <MenuIcon name={link.icon} className={styles.icon} />
            <span>{link.label}</span>
            <span aria-hidden="true">›</span>
          </button>
        ))}
      </nav>
    </AppPage>
  );
}
