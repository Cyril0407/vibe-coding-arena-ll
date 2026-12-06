import { z } from "zod";
import { parseCoursePack, type CoursePack } from "./course-pack";
import { pythagorasPack } from "./course-pack.example";
import { parseBattleState, type BattleAnswer, type BattleState } from "./battle-state";

export interface EncounterResult { stage: number; attemptId: string }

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
  encounters?: EncounterResult[];
  cloudRevision?: number;
  revision: number;
  savedAt: string;
}

/** Complete offline example; online checkpoints additionally identify an owned archived pack. */
export const adventureSaveExample: AdventureSave = {
  version: 1, id: "620a5e5e-95a9-4c62-9aa4-a1a6c85a8ae2", packId: "demo-pythagoras", ownerId: null,
  pack: pythagorasPack, worldId: "hantee", screen: "village", notionIndex: 0, review: false,
  completed: 0, xp: 0, learned: [], battle: null, answers: [], encounters: [], cloudRevision: 0,
  revision: 1, savedAt: "2026-12-06T00:00:00.000Z",
};

const uuid = z.string().uuid();
const answerSchema = z.object({
  eventId: uuid, questionId: z.string().min(1).max(40), notionId: z.string().min(1).max(40),
  correct: z.boolean(), attemptId: uuid.optional(),
  selected: z.number().int().min(0).max(3).nullable().optional(), answer: z.string().max(120).optional(),
});

const saveSchema = z.object({
  version: z.literal(1), id: uuid,
  packId: z.union([uuid, z.literal("demo-pythagoras")]).nullable(), ownerId: uuid.nullable(),
  pack: z.unknown(), worldId: z.string().regex(/^[a-z0-9-]{1,40}$/u),
  screen: z.enum(["village", "lesson", "map", "battle", "victory"]),
  notionIndex: z.number().int().min(0), review: z.boolean(), completed: z.number().int().min(0), xp: z.number().int().min(0),
  learned: z.array(z.string().min(1).max(40)).max(4), battle: z.unknown(), answers: z.array(answerSchema).max(10_000),
  encounters: z.array(z.object({ stage: z.number().int().min(0).max(4), attemptId: uuid })).max(5).optional(),
  cloudRevision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER).optional(),
  revision: z.number().int().min(1).max(Number.MAX_SAFE_INTEGER), savedAt: z.string().datetime({ offset: true }),
});

/** Same validation for local caches and data returned by the persistence API. */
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
  for (const notion of pack.notions) for (const question of notion.questions) questionOwners.set(question.id, notion.id);
  for (const question of pack.boss.steps) questionOwners.set(question.id, "boss");
  if (saved.xp > questionOwners.size * 20) return null;
  const events = new Set<string>();
  for (const answer of saved.answers) {
    if (events.has(answer.eventId) || questionOwners.get(answer.questionId) !== answer.notionId) return null;
    events.add(answer.eventId);
  }
  if (saved.encounters?.some((encounter, index) => encounter.stage !== index || encounter.stage > pack.notions.length)) return null;
  const questions = saved.completed < pack.notions.length ? pack.notions[saved.completed].questions : pack.boss.steps;
  const battle = saved.battle === null ? null : parseBattleState(saved.battle, questions);
  if (saved.battle !== null && battle === null) return null;
  if (saved.screen === "battle" && battle === null) return null;
  return { ...saved, pack, battle };
}
