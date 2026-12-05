/**
 * Vérifie l'orthographe des nombres écrits en lettres, de 0 à 999 999.
 * Une réponse faite seulement de mots-nombres est relue pour trouver sa valeur, puis comparée
 * à l'écriture exacte de cette valeur, sans tenir compte des espaces, traits d'union, accents et majuscules.
 * Les deux orthographes, traditionnelle et de 1990, se ramènent ainsi à la même forme.
 */

const UNITS = [
  "zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf",
  "dix", "onze", "douze", "treize", "quatorze", "quinze", "seize",
];
const TENS: Record<number, string> = { 2: "vingt", 3: "trente", 4: "quarante", 5: "cinquante", 6: "soixante" };

function belowHundred(n: number): string {
  if (n < 17) return UNITS[n] ?? "";
  if (n < 20) return `dix-${UNITS[n - 10]}`;
  if (n < 70) {
    const tens = TENS[Math.floor(n / 10)] ?? "";
    const unit = n % 10;
    if (unit === 0) return tens;
    return unit === 1 ? `${tens}-et-un` : `${tens}-${UNITS[unit]}`;
  }
  if (n < 80) return n === 71 ? "soixante-et-onze" : `soixante-${belowHundred(n - 60)}`;
  if (n === 80) return "quatre-vingts";
  return `quatre-vingt-${belowHundred(n - 80)}`;
}

/** plural = false quand « mille » suit : deux-cent-mille, quatre-vingt-mille. */
function belowThousand(n: number, plural: boolean): string {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  let restWords = rest === 0 ? "" : belowHundred(rest);
  if (!plural && restWords === "quatre-vingts") restWords = "quatre-vingt";
  if (hundreds === 0) return restWords;
  const head = hundreds === 1 ? "cent" : `${UNITS[hundreds]}-cent${rest === 0 && plural ? "s" : ""}`;
  return restWords ? `${head}-${restWords}` : head;
}

/** L'écriture exacte d'un nombre entier de 0 à 999 999, en orthographe de 1990. */
export function frenchNumberWords(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > 999_999) throw new RangeError(`Hors bornes : ${n}`);
  if (n === 0) return "zéro";
  const thousands = Math.floor(n / 1000);
  const rest = n % 1000;
  if (thousands === 0) return belowThousand(rest, true);
  const head = thousands === 1 ? "mille" : `${belowThousand(thousands, false)}-mille`;
  return rest === 0 ? head : `${head}-${belowThousand(rest, true)}`;
}

const normalize = (value: string) =>
  value.toLocaleLowerCase("fr").normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[\s-]+/g, "");

const WORD_VALUES: Record<string, number> = Object.fromEntries([
  ...UNITS.map((word, value) => [normalize(word), value] as const),
  ["vingt", 20], ["vingts", 20], ["trente", 30], ["quarante", 40], ["cinquante", 50], ["soixante", 60],
]);

/** La valeur d'une suite de mots-nombres, ou null si la réponse contient autre chose. */
function readNumberWords(answer: string): number | null {
  const tokens = answer.toLocaleLowerCase("fr").normalize("NFD").replace(/\p{Diacritic}/gu, "").split(/[\s-]+/).filter(Boolean);
  if (tokens.length === 0) return null;
  let total = 0;
  let current = 0;
  let sawNumber = false;
  for (const token of tokens) {
    if (token === "et") continue;
    sawNumber = true;
    if (token === "cent" || token === "cents") current = (current || 1) * 100;
    else if (token === "mille") {
      total += (current || 1) * 1000;
      current = 0;
    } else if (token in WORD_VALUES) {
      const value = WORD_VALUES[token] ?? 0;
      // quatre-vingt : le 4 déjà lu multiplie le 20.
      current = value === 20 && current % 100 === 4 ? current + 76 : current + value;
    } else return null;
  }
  return sawNumber ? total + current : null;
}

/**
 * Rend l'écriture exacte si la réponse est un nombre en lettres mal orthographié,
 * null si elle est juste ou si ce n'est pas un nombre en lettres.
 */
export function misspelledNumber(answer: string): string | null {
  const value = readNumberWords(answer);
  if (value === null || value > 999_999) return null;
  const expected = frenchNumberWords(value);
  return normalize(answer) === normalize(expected) ? null : expected;
}

/**
 * La valeur d'un nombre en lettres bien orthographié, ou null.
 * Sert à repérer un QCM qui propose deux écritures justes du même nombre (« sept-cents » et « sept cents »).
 */
export function correctlySpelledNumber(answer: string): number | null {
  const value = readNumberWords(answer);
  if (value === null || value > 999_999) return null;
  return misspelledNumber(answer) === null ? value : null;
}
