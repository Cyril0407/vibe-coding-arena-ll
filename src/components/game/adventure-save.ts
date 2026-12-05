import { z } from "zod";
import { parseCoursePack, type CoursePack } from "../../lib/contracts/course-pack";
import { parseBattleState, type BattleAnswer, type BattleState } from "./battle-state";

export interface AdventureSave {
  version: 1;
  id: string;
  packId: string | null;
  ownerId: string | null;
  pack: CoursePack;
  worldId: string;
  screen: "village" | "lesson" | "map" | "battle" | "victory";
  notionIndex: number;
  review: boolean;
  completed: number;
  xp: number;
  learned: string[];
  battle: BattleState | null;
  answers: BattleAnswer[];
  revision: number;
  savedAt: string;
}

const uuid = z.string().uuid();
const answerSchema = z.object({
  eventId: uuid,
  questionId: z.string().min(1).max(40),
  notionId: z.string().min(1).max(40),
  correct: z.boolean(),
});

const saveSchema = z.object({
  version: z.literal(1),
  id: uuid,
  packId: z.union([uuid, z.literal("demo-pythagoras")]).nullable(),
  ownerId: uuid.nullable(),
  pack: z.unknown(),
  worldId: z.string().regex(/^[a-z0-9-]{1,40}$/u),
  screen: z.enum(["village", "lesson", "map", "battle", "victory"]),
  notionIndex: z.number().int().min(0),
  review: z.boolean(),
  completed: z.number().int().min(0),
  xp: z.number().int().min(0),
  learned: z.array(z.string().min(1).max(40)).max(4),
  battle: z.unknown(),
  answers: z.array(answerSchema).max(10_000),
  revision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER),
  savedAt: z.string().datetime({ offset: true }),
});

const SAVE_KEY_PREFIX = "flamel.adventure.v1.";
const MAX_SAVE_CHARS = 2_000_000;

function saveKey(ownerId: string | null): string | null {
  if (ownerId === null) return `${SAVE_KEY_PREFIX}demo`;
  return uuid.safeParse(ownerId).success ? `${SAVE_KEY_PREFIX}${ownerId}` : null;
}

/** Local storage is untrusted: a stale or edited checkpoint must never break the game. */
export function parseAdventureSave(value: unknown): AdventureSave | null {
  const parsed = saveSchema.safeParse(value);
  if (!parsed.success) return null;
  const saved = parsed.data;
  const parsedPack = parseCoursePack(saved.pack);
  if (!parsedPack.ok) return null;
  const pack = parsedPack.pack;
  if (saved.notionIndex >= pack.notions.length || saved.completed > pack.notions.length) return null;
  if (saved.screen === "victory" && saved.completed !== pack.notions.length) return null;
  if (saved.review && saved.screen !== "lesson") return null;
  if (saved.packId === "demo-pythagoras" && saved.ownerId !== null) return null;
  if (saved.packId !== null && saved.packId !== "demo-pythagoras" && saved.ownerId === null) return null;

  const notionIds = new Set(pack.notions.map((notion) => notion.id));
  if (new Set(saved.learned).size !== saved.learned.length || saved.learned.some((id) => !notionIds.has(id))) return null;

  const questionOwners = new Map<string, string>();
  for (const notion of pack.notions) {
    for (const question of notion.questions) questionOwners.set(question.id, notion.id);
  }
  for (const question of pack.boss.steps) questionOwners.set(question.id, "boss");
  if (saved.xp > questionOwners.size * 20) return null;
  const events = new Set<string>();
  for (const answer of saved.answers) {
    if (events.has(answer.eventId) || questionOwners.get(answer.questionId) !== answer.notionId) return null;
    events.add(answer.eventId);
  }

  const questions = saved.completed < pack.notions.length
    ? pack.notions[saved.completed].questions
    : pack.boss.steps;
  const battle = saved.battle === null ? null : parseBattleState(saved.battle, questions);
  if (saved.battle !== null && battle === null) return null;
  if (saved.screen === "battle" && battle === null) return null;

  // Return only declared fields, never incidental tokens, files or other browser state.
  return { ...saved, pack, battle };
}

/** Each anonymous student has a separate slot; the offline demo has its own slot. */
export function readAdventureSave(ownerId: string | null): AdventureSave | null {
  const key = saveKey(ownerId);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw.length > MAX_SAVE_CHARS) return null;
    const value: unknown = JSON.parse(raw);
    const saved = parseAdventureSave(value);
    return saved?.ownerId === ownerId ? saved : null;
  } catch {
    return null;
  }
}

export const SAVE_FAILED_MESSAGE = "Ta progression ne peut pas être gardée sur cet appareil.";

/** Warns once when the browser refuses the checkpoint, and clears the warning when saving works again. */
export function nextSaveMessage(current: string, saved: boolean): string {
  if (!saved) return SAVE_FAILED_MESSAGE;
  return current === SAVE_FAILED_MESSAGE ? "" : current;
}

/** False lets the interface explain that this browser could not retain the checkpoint. */
export function writeAdventureSave(value: AdventureSave): boolean {
  const saved = parseAdventureSave(value);
  if (!saved) return false;
  const key = saveKey(saved.ownerId);
  if (!key) return false;
  try {
    const serialized = JSON.stringify(saved);
    if (serialized.length > MAX_SAVE_CHARS) return false;
    localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}
