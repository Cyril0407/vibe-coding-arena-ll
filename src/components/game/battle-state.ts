import type { CoursePack, Notion, Question } from "../../lib/contracts/course-pack";
import { isShortAnswerCorrect, type BattleAnswer, type BattleState } from "../../lib/contracts/battle-state";

export { battleStateSchema, createBattleState, parseBattleState, type BattleAnswer, type BattleState } from "../../lib/contracts/battle-state";

/** Typing stays in the input; save the full checkpoint on blur or a game action. */
export function isCheckpointChange(patch: Partial<BattleState>): boolean {
  return Object.keys(patch).some((key) => key !== "answer");
}

/** Old local games keep their resources and question; subsequent answers get an attempt identity. */
export function resumeBattleState(saved: BattleState): BattleState & { attemptId: string } {
  return { ...saved, attemptId: saved.attemptId ?? crypto.randomUUID() };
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
