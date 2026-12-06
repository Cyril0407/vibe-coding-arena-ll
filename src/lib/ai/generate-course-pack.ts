import type Anthropic from "@anthropic-ai/sdk";
import { courseSourceSchema, parseCoursePack, type CoursePack } from "../contracts/course-pack";
import { buildCourseMessage, type CourseFile } from "./prompt";

export type ChatMessage = Anthropic.Beta.BetaMessageParam;

/** Ce que rend un appel au modèle, réduit à ce dont la génération a besoin. */
export type ModelReply = {
  /** Le modèle qui a vraiment répondu (message.model), il peut différer du modèle demandé après une bascule. */
  model: string;
  stopReason: string;
  /** Le texte du modèle qui a répondu en dernier, sans celui d'un modèle remplacé en cours de route. */
  text: string;
  usage: { inputTokens: number; outputTokens: number };
};

export type CourseModel = {
  countTokens: (messages: ChatMessage[]) => Promise<number>;
  send: (messages: ChatMessage[], options: { timeoutMs: number }) => Promise<ModelReply>;
};

export type GenerationMeta = {
  /** Le modèle de la dernière réponse, relevé pour prouver chaque essai (D-025). */
  model: string | null;
  attempts: number;
  inputTokens: number;
  outputTokens: number;
  costUsd: number;
  durationMs: number;
};

export type GenerationFailure = "invalid_output" | "refused" | "truncated" | "too_long" | "upstream_error" | "person";

type GenerationOutcome = { ok: true; pack: CoursePack } | { ok: false; reason: GenerationFailure };

export type GenerationResult = GenerationOutcome & { meta: GenerationMeta };

export type Audience = { age: number; level: string };

const MAX_ATTEMPTS = 2;
/** Environ 25 pages. Au-delà (un manuel entier), le coût et l'attente ne sont plus raisonnables pour une séance. */
export const MAX_COURSE_INPUT_TOKENS = 50_000;
/**
 * Temps total accordé à Claude, sous les 300 s de la fonction Vercel, pour toujours répondre à l'écran.
 * Mesures du 2026-12-05 : 1 page en 45 à 60 s, 23 pages en 105 s.
 */
const TOTAL_BUDGET_MS = 280_000;
/** Une seconde tentative ne démarre que si la première a été assez rapide pour qu'elle tienne dans le budget. */
const RETRY_DEADLINE_MS = 130_000;
/** Tarif Claude Sonnet 5.5 en dollars par million de jetons, réflexion comprise dans la sortie. */
const PRICE_PER_MILLION = { input: 2, output: 10 };

const MISSING_SOURCE =
  "Le champ source manque. Indique si la photo montre un cours (course), un objet (object, avec objectName) ou une personne (person).";

type PackReading = { ok: true; pack: CoursePack } | { ok: false; message: string } | { ok: false; person: true };

function readPack(text: string, audience: Audience): PackReading {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false as const, message: "La réponse n'est pas un JSON valide. Rends uniquement le pack, dans la forme demandée." };
  }
  if (raw === null || typeof raw !== "object") return parseCoursePack(raw);
  // Une photo de personne est refusée avant tout contrôle du reste : rien de ce pack n'est gardé ni corrigé (D-027).
  if ("source" in raw && courseSourceSchema.safeParse(raw.source).data?.kind === "person") return { ok: false, person: true };
  const parsed = parseCoursePack({ ...raw, audience });
  if (parsed.ok && !parsed.pack.source) return { ok: false, message: MISSING_SOURCE };
  return parsed;
}

/** Le pack refusé est rejoué en texte seul, la réflexion des tours passés n'a pas à être renvoyée. */
function correctionTurns(previousText: string, message: string): ChatMessage[] {
  return [
    { role: "assistant", content: previousText.trim() || "{}" },
    {
      role: "user",
      content: `Le pack ne respecte pas le contrat. Corrige seulement ces points et rends le pack complet :\n${message}`,
    },
  ];
}

/**
 * Un appel à Claude, revalidé par le contrat, avec une seconde tentative qui reçoit la liste des défauts.
 * Un pack qui échoue deux fois n'atteint jamais l'élève. Une panne de l'API devient un échec, jamais une exception.
 */
export async function generateCoursePack(input: {
  model: CourseModel;
  pages: CourseFile[];
  audience: Audience;
  now?: () => number;
}): Promise<GenerationResult> {
  const now = input.now ?? Date.now;
  const startedAt = now();
  const messages: ChatMessage[] = [buildCourseMessage(input.pages, input.audience.level)];
  const meta: Omit<GenerationMeta, "costUsd" | "durationMs"> = { model: null, attempts: 0, inputTokens: 0, outputTokens: 0 };

  const finish = (outcome: GenerationOutcome): GenerationResult => {
    const costUsd = (meta.inputTokens * PRICE_PER_MILLION.input + meta.outputTokens * PRICE_PER_MILLION.output) / 1_000_000;
    return { ...outcome, meta: { ...meta, costUsd, durationMs: now() - startedAt } };
  };

  try {
    if ((await input.model.countTokens(messages)) > MAX_COURSE_INPUT_TOKENS) return finish({ ok: false, reason: "too_long" });

    while (meta.attempts < MAX_ATTEMPTS) {
      const reply = await input.model.send(messages, { timeoutMs: TOTAL_BUDGET_MS - (now() - startedAt) });
      meta.attempts += 1;
      meta.model = reply.model;
      meta.inputTokens += reply.usage.inputTokens;
      meta.outputTokens += reply.usage.outputTokens;

      if (reply.stopReason === "refusal") return finish({ ok: false, reason: "refused" });
      if (reply.stopReason === "max_tokens") return finish({ ok: false, reason: "truncated" });

      const parsed = readPack(reply.text, input.audience);
      if (parsed.ok) return finish({ ok: true, pack: parsed.pack });
      if ("person" in parsed) return finish({ ok: false, reason: "person" });
      if (meta.attempts >= MAX_ATTEMPTS || now() - startedAt > RETRY_DEADLINE_MS) break;
      messages.push(...correctionTurns(reply.text, parsed.message));
    }
    return finish({ ok: false, reason: "invalid_output" });
  } catch (error) {
    const cause = error instanceof Error ? `${error.name}: ${error.message.slice(0, 200)}` : "inconnue";
    console.error("generate-course-pack, appel à Claude en échec", cause);
    return finish({ ok: false, reason: "upstream_error" });
  }
}
