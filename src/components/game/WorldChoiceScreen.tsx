import { worldAsset, type WorldConfig } from "@/worlds";
import { AppPage } from "./AppPage";
import { sortWorldsForChoice, WORLD_LABELS } from "./world-labels";
import styles from "./app-screens.module.css";

/** Choix de l'univers : il change les décors et les personnages, jamais le cours ni la progression. */
export function WorldChoiceScreen({ worlds, selectedId, backLabel, onSelect, onConfirm, onBack }: {
  worlds: readonly WorldConfig[];
  selectedId: string;
  backLabel: string;
  onSelect: (id: string) => void;
  onConfirm: () => void;
  onBack: () => void;
}) {
  const selected = worlds.find((world) => world.id === selectedId) ?? worlds[0];
  return (
    <AppPage screenId="univers" title="Choisis ton univers" back={{ label: backLabel, onClick: onBack }}
      footer={<button type="button" className={styles.primary} onClick={onConfirm}>Continuer dans {selected.name}</button>}>
      <div className={styles.worldGrid} role="group" aria-label="Univers prêts à jouer">
        {sortWorldsForChoice(worlds).map((world) => (
          <button key={world.id} type="button" className={styles.worldTile} aria-pressed={world.id === selected.id} aria-label={world.name} onClick={() => onSelect(world.id)}>
            <span className={styles.worldThumb}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className={world.style === "pixel" ? styles.pixel : undefined} src={worldAsset(world, world.hub)} alt="" />
            </span>
            <span className={styles.worldName}>{WORLD_LABELS[world.id] ?? world.name}</span>
          </button>
        ))}
      </div>
      <p className={styles.small}>Tu peux en changer à tout moment, sans perdre tes cours.</p>
    </AppPage>
  );
}
