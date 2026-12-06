import { z } from "zod";
import type { Question } from "./course-pack";

export const MAX_CHANCES = 3;
export const LEGACY_MAX_CHANCES = 5;
export const MAX_HINTS = 2;

export function normalizeAnswer(answer: string): string {
  return answer.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("fr").trim()
    .replace(/\s+/gu, " ").replace(/[’‘`]/gu, "'").replace(/(\d),(\d)/gu, "$1.$2")
    .replace(/ ?([=+\-*/×]) ?/gu, "$1");
}

export function isShortAnswerCorrect(input: string, acceptedAnswers: readonly string[]): boolean {
  const normalized = normalizeAnswer(input);
  return normalized.length > 0 && acceptedAnswers.some((answer) => normalizeAnswer(answer) === normalized);
}

export const battleStateSchema = z.object({
  attemptId: z.string().uuid().optional(),
  questionIndex: z.number().int().min(0),
  /** Current question first; an error moves to the back for notion encounters. */
  queue: z.array(z.number().int().min(0)).min(1).max(3).optional(),
  /** Read compatibility for the first rotating-pool checkpoints. New writes use queue. */
  pendingQuestions: z.array(z.number().int().min(0)).min(1).max(3).optional(),
  maxChances: z.union([z.literal(MAX_CHANCES), z.literal(LEGACY_MAX_CHANCES)]).optional(),
  hearts: z.number().int().min(0).max(LEGACY_MAX_CHANCES),
  mistakes: z.number().int().min(0).max(10_000),
  result: z.boolean().nullable(),
  selected: z.number().int().min(0).max(3).nullable(),
  answer: z.string().max(120),
  hint: z.boolean(),
  hintsLeft: z.number().int().min(0).max(MAX_HINTS),
  hinted: z.array(z.number().int().min(0)).max(MAX_HINTS).optional(),
  /** Old checkpoints knew the number spent, but not every question that received a hint. */
  legacyHintsSpent: z.number().int().min(0).max(MAX_HINTS).optional(),
  shieldLeft: z.boolean(),
  shieldUsed: z.boolean(),
  fiftyLeft: z.boolean(),
  hiddenChoices: z.array(z.number().int().min(0).max(3)).max(2),
  /** Display positions map to original choice indices; selected and hiddenChoices stay original. */
  choiceOrder: z.array(z.number().int().min(0).max(3)).min(1).max(4).optional(),
});

export type BattleState = z.infer<typeof battleStateSchema>;

export interface BattleAnswer {
  eventId: string;
  questionId: string;
  /** Boss steps have no individual notion mapping in the course pack. */
  notionId: string;
  correct: boolean;
  attemptId?: string;
  selected?: number | null;
  answer?: string;
}

/** Complete checkpoint example; older local saves may omit attemptId. */
export const battleStateExample: BattleState = {
  attemptId: "19f8f2ab-6120-4415-a24b-9f8c943e053d", questionIndex: 0, hearts: MAX_CHANCES, maxChances: MAX_CHANCES, mistakes: 0,
  queue: [0, 1, 2],
  result: null, selected: null, answer: "", hint: false, hintsLeft: MAX_HINTS, hinted: [],
  shieldLeft: true, shieldUsed: false, fiftyLeft: true, hiddenChoices: [],
};

export function createBattleState(questionCount = 3): BattleState & { attemptId: string } {
  return {
    attemptId: crypto.randomUUID(), questionIndex: 0, hearts: MAX_CHANCES, maxChances: MAX_CHANCES, mistakes: 0,
    queue: Array.from({ length: questionCount }, (_, index) => index),
    result: null, selected: null, answer: "", hint: false, hintsLeft: MAX_HINTS, hinted: [],
    shieldLeft: true, shieldUsed: false, fiftyLeft: true, hiddenChoices: [],
  };
}

/** An old encounter keeps its original five-chance budget until a new encounter begins. */
export function battleChanceLimit(state: BattleState): 3 | 5 {
  return state.maxChances ?? LEGACY_MAX_CHANCES;
}

/** Preserve historical resources without inventing which past questions received a hint. */
export function migrateBattleState(state: BattleState, questionCount: number): BattleState {
  const { pendingQuestions, ...current } = state;
  const hinted = state.hinted ?? (state.hint ? [state.questionIndex] : []);
  const legacyHintsSpent = state.legacyHintsSpent ?? (state.hinted === undefined ? MAX_HINTS - state.hintsLeft - hinted.length : 0);
  return {
    ...current,
    maxChances: battleChanceLimit(state),
    queue: state.queue ?? pendingQuestions ?? Array.from({ length: questionCount - state.questionIndex }, (_, index) => state.questionIndex + index),
    hinted,
    ...(legacyHintsSpent > 0 ? { legacyHintsSpent } : {}),
  };
}

/** Local and remote checkpoints must fit the question being resumed. */
export function parseBattleState(value: unknown, questions: readonly Question[]): BattleState | null {
  const parsed = battleStateSchema.safeParse(value);
  if (!parsed.success) return null;
  const original = parsed.data;
  if (original.queue && original.pendingQuestions && original.queue.join(",") !== original.pendingQuestions.join(",")) return null;
  const state = migrateBattleState(original, questions.length);
  const question = questions[state.questionIndex];
  if (!question) return null;
  const queue = state.queue;
  if (!queue?.length || queue[0] !== state.questionIndex || new Set(queue).size !== queue.length
    || queue.some((index) => index >= questions.length)) return null;
  if (state.hearts > battleChanceLimit(state)) return null;
  if (state.hearts === 0 && state.result !== false) return null;
  if (state.shieldUsed && state.shieldLeft) return null;
  const hinted = state.hinted ?? [];
  if (new Set(hinted).size !== hinted.length || hinted.some((index) => index >= questions.length)
    || hinted.length + (state.legacyHintsSpent ?? 0) !== MAX_HINTS - state.hintsLeft
    || state.hint !== hinted.includes(state.questionIndex)) return null;
  if (new Set(state.hiddenChoices).size !== state.hiddenChoices.length) return null;
  if (state.hiddenChoices.length > 0 && state.fiftyLeft) return null;
  if (question.type === "short") {
    if (state.selected !== null || state.hiddenChoices.length > 0 || state.choiceOrder !== undefined) return null;
    if (state.result !== null && (!state.answer.trim() || isShortAnswerCorrect(state.answer, question.acceptedAnswers) !== state.result)) return null;
  } else {
    if (state.choiceOrder && (state.choiceOrder.length !== question.choices.length
      || new Set(state.choiceOrder).size !== question.choices.length
      || state.choiceOrder.some((index) => index >= question.choices.length))) return null;
    if (state.selected !== null && state.selected >= question.choices.length) return null;
    if (state.hiddenChoices.some((index) => index >= question.choices.length || index === question.answerIndex)) return null;
    if (state.result !== null && (state.selected === null || (state.selected === question.answerIndex) !== state.result)) return null;
    if (state.selected !== null && state.hiddenChoices.includes(state.selected)) return null;
  }
  if (state.result === null && state.selected !== null) return null;
  return state;
}
