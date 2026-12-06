import type { CoursePack, Notion, Question } from "../../lib/contracts/course-pack";
import { battleChanceLimit, isShortAnswerCorrect, MAX_HINTS, migrateBattleState, type BattleAnswer, type BattleState } from "../../lib/contracts/battle-state";

export { battleChanceLimit, battleStateSchema, createBattleState, MAX_CHANCES, MAX_HINTS, parseBattleState, type BattleAnswer, type BattleState } from "../../lib/contracts/battle-state";

/** Old local games keep their resources and question; subsequent answers get an attempt identity. */
export function resumeBattleState(saved: BattleState, questionCount = 3): BattleState & { attemptId: string } {
  return { ...migrateBattleState(saved, questionCount), attemptId: saved.attemptId ?? crypto.randomUUID() };
}

/** Feedback stays on the current question until the player chooses to continue. */
function advanceQueue(state: BattleState, questionCount: number, rotateOnError: boolean): BattleState | null {
  if (state.result === null || state.hearts === 0) return state;
  const current = migrateBattleState(state, questionCount);
  const pending = current.queue!;
  if (state.result && pending.length === 1) return null;
  const rest = pending.slice(1);
  const queue = state.result ? rest : rotateOnError ? [...rest, pending[0]] : pending;
  const questionIndex = queue[0];
  return {
    ...current, queue, questionIndex,
    result: null, selected: null, answer: "", hint: current.hinted?.includes(questionIndex) ?? false,
    hiddenChoices: [], shieldUsed: false, choiceOrder: undefined,
  };
}

export function answerBattleQuestion(state: BattleState, question: Question, selected: number | null = null): BattleState {
  if (state.result !== null || state.hearts === 0) return state;
  if (question.type === "mcq" && (selected === null || !Number.isInteger(selected)
    || selected < 0 || selected >= question.choices.length || state.hiddenChoices.includes(selected))) return state;
  if (question.type === "short" && !state.answer.trim()) return state;
  const correct = question.type === "mcq" ? selected === question.answerIndex : isShortAnswerCorrect(state.answer, question.acceptedAnswers);
  return {
    ...state, selected: question.type === "mcq" ? selected : null, result: correct,
    hearts: correct ? state.hearts : state.hearts - 1,
    mistakes: state.mistakes + (correct ? 0 : 1),
  };
}

function shuffledIndices(indices: readonly number[], random: () => number): number[] {
  const shuffled = [...indices];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const sample = random();
    const picked = Number.isFinite(sample) ? Math.min(index, Math.max(0, Math.floor(sample * (index + 1)))) : 0;
    [shuffled[index], shuffled[picked]] = [shuffled[picked], shuffled[index]];
  }
  return shuffled;
}

export function nextBattleQuestion(state: BattleState, questions: readonly Question[], options: { rotateOnError?: boolean; random?: () => number } = {}): BattleState | null {
  const next = advanceQueue(state, questions.length, options.rotateOnError ?? true);
  if (next === null || next === state) return next;
  const question = questions[next.questionIndex];
  if (question.type !== "mcq") return next;
  const original = question.choices.map((_, index) => index);
  const choiceOrder = shuffledIndices(original, options.random ?? Math.random);
  const previous = next.questionIndex === state.questionIndex ? state.choiceOrder ?? original : original;
  if (choiceOrder.every((index, position) => index === previous[position])) choiceOrder.push(choiceOrder.shift()!);
  return { ...next, choiceOrder };
}

export function applyHint(state: BattleState): BattleState {
  if (state.result === true || state.hearts === 0 || state.hint) return state;
  const hinted = state.hinted ?? [];
  if (hinted.includes(state.questionIndex)) return { ...state, hint: true };
  if (state.hintsLeft === 0) return state;
  const legacyHintsSpent = state.legacyHintsSpent ?? (state.hinted === undefined ? MAX_HINTS - state.hintsLeft : 0);
  return {
    ...state, hint: true, hinted: [...hinted, state.questionIndex], hintsLeft: state.hintsLeft - 1,
    ...(legacyHintsSpent > 0 ? { legacyHintsSpent } : {}),
  };
}

/** The healing joker can recover the final chance before the encounter is restarted. */
export function applyExtraChance(state: BattleState): BattleState {
  if (!state.shieldLeft || state.hearts >= battleChanceLimit(state)) return state;
  return { ...state, hearts: state.hearts + 1, shieldLeft: false, shieldUsed: true };
}

export function applyFiftyFifty(state: BattleState, question: Question, random: () => number = Math.random): BattleState {
  if (!state.fiftyLeft) return state;
  if (question.type === "short") {
    if (state.hearts >= battleChanceLimit(state)) return state;
    return { ...state, hearts: state.hearts + 1, fiftyLeft: false };
  }
  if (state.result !== null || state.hearts === 0) return state;
  const wrongChoices = question.choices.map((_, index) => index).filter((index) => index !== question.answerIndex);
  return { ...state, hiddenChoices: shuffledIndices(wrongChoices, random).slice(0, 2), fiftyLeft: false };
}

export function battleXp(questionCount: number, mistakes: number): number {
  return Math.max(10, questionCount * 20 - mistakes * 5);
}

export function battleSuccesses(state: BattleState, questionCount: number): number {
  const remaining = state.queue?.length ?? state.pendingQuestions?.length ?? questionCount - state.questionIndex;
  return questionCount - remaining + (state.result === true ? 1 : 0);
}

/** Preserve what was entered so the server can grade it independently. */
export function createBattleAnswer(question: Question, notionId: string, state: BattleState & { attemptId: string }, selected: number | null = null): BattleAnswer {
  return {
    eventId: crypto.randomUUID(),
    attemptId: state.attemptId,
    questionId: question.id,
    notionId,
    selected: question.type === "mcq" ? selected : null,
    answer: question.type === "short" ? state.answer : "",
    correct: question.type === "mcq" ? selected === question.answerIndex : isShortAnswerCorrect(state.answer, question.acceptedAnswers),
  };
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
