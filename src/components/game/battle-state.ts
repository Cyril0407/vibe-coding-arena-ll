import { z } from "zod";
import type { CoursePack, Notion, Question } from "../../lib/contracts/course-pack";
import { isShortAnswerCorrect } from "./answer-matching";

export const battleStateSchema = z.object({
  questionIndex: z.number().int().min(0),
  hearts: z.number().int().min(0).max(5),
  mistakes: z.number().int().min(0),
  result: z.boolean().nullable(),
  selected: z.number().int().min(0).max(3).nullable(),
  answer: z.string().max(120),
  hint: z.boolean(),
  hintsLeft: z.number().int().min(0).max(2),
  shieldLeft: z.boolean(),
  shieldUsed: z.boolean(),
  fiftyLeft: z.boolean(),
  hiddenChoices: z.array(z.number().int().min(0).max(3)).max(2),
});

export type BattleState = z.infer<typeof battleStateSchema>;

export interface BattleAnswer {
  eventId: string;
  questionId: string;
  /** A boss step can cover several notions; the pack does not identify one notion per step. */
  notionId: string;
  correct: boolean;
}

export function createBattleState(): BattleState {
  return {
    questionIndex: 0,
    hearts: 5,
    mistakes: 0,
    result: null,
    selected: null,
    answer: "",
    hint: false,
    hintsLeft: 2,
    shieldLeft: true,
    shieldUsed: false,
    fiftyLeft: true,
    hiddenChoices: [],
  };
}

/** Typing a short answer stays on screen; only a real game move is worth a full checkpoint. */
export function isCheckpointChange(patch: Partial<BattleState>): boolean {
  return Object.keys(patch).some((key) => key !== "answer");
}

/** A checkpoint is browser data, so it must still fit the question being resumed. */
export function parseBattleState(value: unknown, questions: readonly Question[]): BattleState | null {
  const parsed = battleStateSchema.safeParse(value);
  if (!parsed.success) return null;
  const state = parsed.data;
  const question = questions[state.questionIndex];
  if (!question) return null;
  if (state.hearts === 0 && state.result !== false) return null;
  if (state.shieldUsed && (state.shieldLeft || state.result !== false)) return null;
  if (state.hint && state.hintsLeft === 2) return null;
  if (new Set(state.hiddenChoices).size !== state.hiddenChoices.length) return null;
  if (state.hiddenChoices.length > 0 && state.fiftyLeft) return null;
  if (question.type === "short") {
    if (state.selected !== null || state.hiddenChoices.length > 0) return null;
    if (state.result !== null && (!state.answer.trim() || isShortAnswerCorrect(state.answer, question.acceptedAnswers) !== state.result)) return null;
  } else {
    if (state.selected !== null && state.selected >= question.choices.length) return null;
    if (state.hiddenChoices.some((index) => index >= question.choices.length || index === question.answerIndex)) return null;
    if (state.result !== null && (state.selected === null || (state.selected === question.answerIndex) !== state.result)) return null;
    if (state.selected !== null && state.hiddenChoices.includes(state.selected)) return null;
  }
  if (state.result === null && state.selected !== null) return null;
  return state;
}

/** Boss questions have no per-step notion mapping: offer the notions actually used by that boss. */
export function getReviewNotions(pack: CoursePack, notionIndex: number | null): Notion[] {
  if (notionIndex !== null) {
    const notion = pack.notions[notionIndex];
    return notion ? [notion] : [];
  }
  return pack.boss.notionIds
    .map((id) => pack.notions.find((notion) => notion.id === id))
    .filter((notion): notion is Notion => notion !== undefined);
}
