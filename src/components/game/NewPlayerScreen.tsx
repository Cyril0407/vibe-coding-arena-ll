import { useState, type FormEvent } from "react";
import { AppPage } from "./AppPage";
import { cleanNickname, DEMO_AGES, DEMO_LEVELS, type DemoPlayer } from "./player";
import styles from "./app-screens.module.css";

/** Profil simplifié : pseudo, âge et niveau suffisent à adapter le ton. Aucun compte n'est créé. */
export function NewPlayerScreen({ initial, onBack, onSave }: {
  initial: DemoPlayer;
  onBack: () => void;
  onSave: (player: DemoPlayer) => void;
}) {
  const [nickname, setNickname] = useState(initial.nickname);
  const [age, setAge] = useState(initial.age);
  const [level, setLevel] = useState(initial.level);
  const clean = cleanNickname(nickname);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (clean) onSave({ nickname: clean, age, level });
  }

  return (
    <AppPage screenId="creation-profil" title="Ton profil" back={{ label: "Tutoriel", onClick: onBack }}>
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.label} htmlFor="player-nickname">Pseudo</label>
        <input className={styles.field} id="player-nickname" value={nickname} onChange={(event) => setNickname(event.target.value)} required maxLength={30} autoComplete="nickname" />
        <label className={styles.label} htmlFor="player-age">Âge</label>
        <select className={styles.field} id="player-age" value={age} onChange={(event) => setAge(Number(event.target.value))}>
          {DEMO_AGES.map((value) => <option key={value} value={value}>{value} ans</option>)}
        </select>
        <label className={styles.label} htmlFor="player-level">Niveau</label>
        <select className={styles.field} id="player-level" value={level} onChange={(event) => setLevel(event.target.value)}>
          {DEMO_LEVELS.map((value) => <option key={value}>{value}</option>)}
        </select>
        <p className={styles.small}>Flamel adapte ses explications à ton âge et à ton niveau.</p>
        <button type="submit" className={styles.primary} disabled={!clean}>C’est parti</button>
      </form>
    </AppPage>
  );
}
