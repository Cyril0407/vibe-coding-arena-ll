import { z } from "zod";
import { parseAdventureSave, type AdventureSave } from "../contracts/adventure-progress";
import { isShortAnswerCorrect, LEGACY_MAX_CHANCES } from "../contracts/battle-state";
import type { CoursePack } from "../contracts/course-pack";

export type ProgressWriteResult =
  | { ok: true; checkpoint: unknown; cloudRevision: number; profileXp: number }
  | { ok: false; code: "conflict" | "forbidden" | "invalid_progress" };

export interface AdventureProgressStore {
  findPack(ownerId: string, packId: string): Promise<CoursePack | null>;
  read(ownerId: string, id?: string): Promise<{ checkpoint: unknown; revision: number } | null>;
  profileXp(ownerId: string): Promise<number | null>;
  save(ownerId: string, checkpoint: AdventureSave, expectedRevision: number): Promise<ProgressWriteResult>;
}

export interface AdventureProgressDeps {
  verifyUser(token: string): Promise<string | null>;
  store: AdventureProgressStore;
}

export type ProgressResponseBody =
  | { ok: true; save: AdventureSave | null; cloudRevision: number; profileXp: number }
  | { ok: false; code: string; message: string };
export type ProgressResponse = { status: number; body: ProgressResponseBody };

const fail = (status: number, code: string, message: string): ProgressResponse => ({ status, body: { ok: false, code, message } });
const INVALID = () => fail(422, "invalid_progress", "Cette progression n’a pas pu être vérifiée. Ta sauvegarde sur cet appareil reste disponible.");
const SIGN_IN = () => fail(401, "not_signed_in", "Ta session a expiré. Reconnecte-toi pour sauvegarder ton aventure.");

/** Scores come from verified successes across each finite pool, never browser XP totals. */
export function calculateAdventureXp(save: AdventureSave): number | null {
  if (!save.encounters) return null;
  const stages = [...save.pack.notions.map((notion) => notion.questions), save.pack.boss.steps];
  const owners = [...save.pack.notions.map((notion) => notion.id), "boss"];
  // Historical encounters had five chances. Allow both healing jokers, but never an unlimited attempt.
  const chanceBudgets = stages.map((questions) => LEGACY_MAX_CHANCES + 1 + (questions.some((question) => question.type === "short") ? 1 : 0));
  const locations = new Map(stages.flatMap((questions, stage) => questions.map((question) => [question.id, { stage, question }] as const)));
  const attempts = new Map<string, { stage: number; solved: Set<string>; mistakes: number }>();
  for (const answer of save.answers) {
    if (!answer.attemptId || answer.selected === undefined || answer.answer === undefined) return null;
    const location = locations.get(answer.questionId);
    if (!location || owners[location.stage] !== answer.notionId) return null;
    const { stage, question } = location;
    let attempt = attempts.get(answer.attemptId);
    if (!attempt) {
      attempt = { stage, solved: new Set(), mistakes: 0 };
      attempts.set(answer.attemptId, attempt);
    }
    if (attempt.stage !== stage || attempt.solved.has(question.id) || attempt.mistakes >= chanceBudgets[stage]) return null;
    let correct: boolean;
    if (question.type === "mcq") {
      if (answer.selected === null || answer.selected >= question.choices.length || answer.answer !== "") return null;
      correct = answer.selected === question.answerIndex;
    } else {
      if (answer.selected !== null || !answer.answer.trim()) return null;
      correct = isShortAnswerCorrect(answer.answer, question.acceptedAnswers);
    }
    if (answer.correct !== correct) return null;
    if (correct) attempt.solved.add(question.id);
    else attempt.mistakes += 1;
  }
  const encounters = save.encounters;
  if (save.completed !== Math.min(encounters.length, save.pack.notions.length)) return null;
  const won = encounters.length === stages.length;
  if ((save.screen === "victory") !== won) return null;
  let xp = 0;
  for (const [index, encounter] of encounters.entries()) {
    const attempt = attempts.get(encounter.attemptId);
    if (encounter.stage !== index || !attempt || attempt.stage !== index || attempt.solved.size !== stages[index].length
      || attempt.mistakes >= chanceBudgets[index]) return null;
    xp += Math.max(10, stages[index].length * 20 - attempt.mistakes * 5);
  }
  return xp;
}

const envelopeSchema = z.object({
  expectedRevision: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  save: z.object({ id: z.string().uuid(), ownerId: z.string().uuid(), packId: z.string().uuid() }).passthrough(),
});

async function verifiedOwner(token: string | null, deps: AdventureProgressDeps): Promise<string | null> {
  return token ? deps.verifyUser(token) : null;
}

export async function handleSaveAdventure(token: string | null, input: unknown, deps: AdventureProgressDeps): Promise<ProgressResponse> {
  const ownerId = await verifiedOwner(token, deps);
  if (!ownerId) return SIGN_IN();
  const envelope = envelopeSchema.safeParse(input);
  if (!envelope.success) return INVALID();
  const { save: proposed, expectedRevision } = envelope.data;
  if (proposed.ownerId !== ownerId) return fail(403, "forbidden", "Cette aventure appartient à un autre personnage.");
  const pack = await deps.store.findPack(ownerId, proposed.packId);
  if (!pack) return fail(404, "pack_missing", "Ce cours n’est pas disponible pour ton personnage.");
  // The archived course is authoritative; a forged browser pack or XP total cannot affect scoring.
  const saved = parseAdventureSave({ ...proposed, pack, xp: 0, cloudRevision: expectedRevision });
  if (!saved) return INVALID();
  const earnedXp = calculateAdventureXp(saved);
  if (earnedXp === null) return INVALID();
  const checkpoint = { ...saved, xp: earnedXp };
  const result = await deps.store.save(ownerId, checkpoint, expectedRevision);
  if (!result.ok) {
    if (result.code === "conflict") return fail(409, "conflict", "Cette aventure a été sauvegardée ailleurs. Recharge sa sauvegarde avant de continuer la synchronisation.");
    if (result.code === "forbidden") return fail(403, "forbidden", "Cette aventure appartient à un autre personnage.");
    return INVALID();
  }
  const canonical = parseAdventureSave(result.checkpoint);
  if (!canonical || canonical.ownerId !== ownerId || canonical.id !== checkpoint.id) throw new Error("Invalid saved adventure");
  return { status: 200, body: { ok: true, save: canonical, cloudRevision: result.cloudRevision, profileXp: result.profileXp } };
}

export async function handleReadAdventure(token: string | null, id: string | undefined, deps: AdventureProgressDeps): Promise<ProgressResponse> {
  const ownerId = await verifiedOwner(token, deps);
  if (!ownerId) return SIGN_IN();
  if (id !== undefined && !z.string().uuid().safeParse(id).success) return fail(400, "invalid_id", "Cette aventure n’est pas reconnue.");
  const profileXp = await deps.store.profileXp(ownerId);
  if (profileXp === null) return fail(409, "profile_missing", "Crée ton personnage avant de sauvegarder une aventure.");
  const row = await deps.store.read(ownerId, id);
  if (!row) return { status: 200, body: { ok: true, save: null, cloudRevision: 0, profileXp } };
  const stored = parseAdventureSave(row.checkpoint);
  if (!stored || stored.ownerId !== ownerId || (id && stored.id !== id) || !stored.packId) throw new Error("Invalid stored adventure");
  const pack = await deps.store.findPack(ownerId, stored.packId);
  if (!pack) return fail(404, "pack_missing", "Ce cours n’est pas disponible pour ton personnage.");
  const saved = parseAdventureSave({ ...stored, pack, cloudRevision: row.revision });
  if (!saved) return INVALID();
  return { status: 200, body: { ok: true, save: saved, cloudRevision: row.revision, profileXp } };
}
