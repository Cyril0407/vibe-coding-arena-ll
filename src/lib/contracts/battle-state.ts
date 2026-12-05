import { z } from "zod";
import type { Question } from "./course-pack";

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
  hearts: z.number().int().min(0).max(5),
  mistakes: z.number().int().min(0).max(10_000),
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
  /** Boss steps have no individual notion mapping in the course pack. */
  notionId: string;
  correct: boolean;
  attemptId?: string;
  selected?: number | null;
  answer?: string;
}

/** Complete checkpoint example; older local saves may omit attemptId. */
export const battleStateExample: BattleState = {
  attemptId: "19f8f2ab-6120-4415-a24b-9f8c943e053d", questionIndex: 0, hearts: 5, mistakes: 0,
  result: null, selected: null, answer: "", hint: false, hintsLeft: 2,
  shieldLeft: true, shieldUsed: false, fiftyLeft: true, hiddenChoices: [],
};

export function createBattleState(): BattleState & { attemptId: string } {
  return {
    attemptId: crypto.randomUUID(), questionIndex: 0, hearts: 5, mistakes: 0,
    result: null, selected: null, answer: "", hint: false, hintsLeft: 2,
    shieldLeft: true, shieldUsed: false, fiftyLeft: true, hiddenChoices: [],
  };
}

/** Local and remote checkpoints must fit the question being resumed. */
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
