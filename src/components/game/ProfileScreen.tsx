"use client";

import { useState, type FormEvent } from "react";
import { isValidPseudonym, PSEUDONYM_MAX, PSEUDONYM_MIN } from "./browser-course-services";
import styles from "./capture.module.css";

export interface ProfileData {
  pseudonym: string;
  age: number;
  level: string;
}

interface ProfileScreenProps {
  initialProfile: ProfileData;
  onSubmit: (profile: ProfileData) => void;
  onBack: () => void;
  busy?: boolean;
  error?: string;
}

const levels = ["Primaire", "6e", "5e", "4e", "3e", "2nde", "1re", "Terminale", "Études supérieures", "Adulte"];

export function ProfileScreen({ initialProfile, onSubmit, onBack, busy = false, error }: ProfileScreenProps) {
  const [profile, setProfile] = useState(initialProfile);
  const pseudonymInvalid = !isValidPseudonym(profile.pseudonym);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const pseudonym = profile.pseudonym.trim();
    if (isValidPseudonym(pseudonym)) onSubmit({ ...profile, pseudonym });
  }

  return (
    <section className={`flamel-screen fm-page ${styles.page}`} data-screen-id="creation-profil" aria-labelledby="profile-title">
      <header className="fm-page-header">
        <button className={`fm-back ${styles.back}`} type="button" onClick={onBack} disabled={busy}><span aria-hidden="true">‹</span> Tes pages</button>
        <h1 id="profile-title">Ton profil</h1>
      </header>
      <div className="fm-page-body">
        <form id="flamel-profile" className={styles.profileForm} onSubmit={submit}>
          <label className="fm-field-label" htmlFor="profile-nickname">Pseudo</label>
          <input className="fm-field" id="profile-nickname" name="nickname" value={profile.pseudonym} onChange={(event) => setProfile({ ...profile, pseudonym: event.target.value })} aria-invalid={pseudonymInvalid} aria-describedby={pseudonymInvalid ? "profile-nickname-help" : undefined} required minLength={PSEUDONYM_MIN} maxLength={PSEUDONYM_MAX} autoComplete="nickname" disabled={busy} />
          {pseudonymInvalid && <p id="profile-nickname-help" className={styles.formError}>Choisis un pseudo de {PSEUDONYM_MIN} à {PSEUDONYM_MAX} caractères.</p>}
          <label className="fm-field-label" htmlFor="profile-age">Âge</label>
          <select className="fm-field" id="profile-age" name="age" value={profile.age} onChange={(event) => setProfile({ ...profile, age: Number(event.target.value) })} required disabled={busy}>
            {Array.from({ length: 94 }, (_, index) => index + 6).map((age) => <option key={age} value={age}>{age} ans</option>)}
          </select>
          <label className="fm-field-label" htmlFor="profile-level">Niveau</label>
          <select className="fm-field" id="profile-level" name="level" value={profile.level} onChange={(event) => setProfile({ ...profile, level: event.target.value })} required disabled={busy}>
            {!levels.includes(profile.level) && <option>{profile.level}</option>}
            {levels.map((level) => <option key={level}>{level}</option>)}
          </select>
          <p className="fm-small">Ton âge et ton niveau aident Flamel à adapter ses explications.</p>
          {error && <p className={styles.formError} role="alert">{error}</p>}
          <button type="submit" className={`fm-action ${styles.primary}`} disabled={busy || pseudonymInvalid}>{busy ? "Préparation du profil…" : "Préparer mon aventure"}</button>
        </form>
      </div>
    </section>
  );
}
