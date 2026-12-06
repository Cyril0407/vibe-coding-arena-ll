/** Profil de démonstration : rien n'est envoyé ni stocké hors de la page. */
export interface DemoPlayer {
  nickname: string;
  age: number;
  level: string;
}

export const DEMO_LEVELS = ["Primaire", "6e", "5e", "4e", "3e", "2nde", "1re", "Terminale", "Études supérieures", "Adulte"] as const;

export const DEMO_AGES = Array.from({ length: 13 }, (_, index) => index + 8);

export function cleanNickname(value: string): string {
  return value.replace(/\s+/g, " ").trim().slice(0, 30);
}
