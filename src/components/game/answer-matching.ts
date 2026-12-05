export function normalizeAnswer(answer: string): string {
  return answer
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("fr")
    .trim()
    .replace(/\s+/gu, " ")
    .replace(/[’‘`]/gu, "'")
    .replace(/(\d),(\d)/gu, "$1.$2")
    .replace(/ ?([=+\-*/×]) ?/gu, "$1");
}

export function isShortAnswerCorrect(input: string, acceptedAnswers: readonly string[]): boolean {
  const normalized = normalizeAnswer(input);
  return normalized.length > 0 && acceptedAnswers.some((answer) => normalizeAnswer(answer) === normalized);
}
