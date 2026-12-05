import { demoCourseResult } from "./course-pack-client";

/** Bornes de la colonne profiles.pseudonym (check 2 à 24 caractères en base). */
export const PSEUDONYM_MIN = 2;
export const PSEUDONYM_MAX = 24;

export function isValidPseudonym(value: string): boolean {
  const length = value.trim().length;
  return length >= PSEUDONYM_MIN && length <= PSEUDONYM_MAX;
}

export interface PlayerProfile {
  pseudonym: string;
  age: number;
  level: string;
}

const PROFILE_KEY = "flamel.demo.profile.v1";

export function readDemoProfile(): PlayerProfile | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? "null");
    if (typeof value !== "object" || value === null) return null;
    if (!("pseudonym" in value && "age" in value && "level" in value)) return null;
    const { pseudonym, age, level } = value;
    if (typeof pseudonym !== "string" || !isValidPseudonym(pseudonym)) return null;
    if (typeof age !== "number" || !Number.isInteger(age) || age < 6 || age > 99) return null;
    if (typeof level !== "string" || !level.trim() || level.length > 40) return null;
    if (!demoCourseResult({ age, level }).ok) return null;
    return { pseudonym, age, level };
  } catch {
    return null;
  }
}

export function rememberDemoProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Le parcours fonctionne aussi quand le navigateur refuse le stockage local.
  }
}
