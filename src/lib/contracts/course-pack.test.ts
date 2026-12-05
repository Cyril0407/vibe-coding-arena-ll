import { describe, expect, it } from "vitest";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { coursePackSchema, MAX_PACK_CHARS, parseCoursePack, TEXT_LIMITS, type CoursePack } from "./course-pack";
import { pythagorasPack } from "./course-pack.example";

const clone = (): CoursePack => structuredClone(pythagorasPack);
const accepts = (pack: unknown) => coursePackSchema.safeParse(pack).success;

function withNotions(count: number): CoursePack {
  const pack = clone();
  const base = pack.notions[0];
  pack.notions = Array.from({ length: count }, (_, i) => ({
    ...structuredClone(base),
    id: `m${i}`,
    questions: base.questions.map((question, j) => ({ ...structuredClone(question), id: `m${i}_q${j}` })),
  }));
  pack.boss.notionIds = ["m0"];
  return pack;
}

describe("coursePackSchema, the shape", () => {
  it("accepts the Pythagoras example", () => {
    expect(accepts(pythagorasPack)).toBe(true);
  });

  it.each([2, 4])("accepts %i notions", (count) => {
    expect(accepts(withNotions(count))).toBe(true);
  });

  it.each([1, 5])("rejects %i notions", (count) => {
    expect(accepts(withNotions(count))).toBe(false);
  });

  it("rejects a notion without exactly three questions", () => {
    const pack = clone();
    pack.notions[0].questions.pop();
    expect(accepts(pack)).toBe(false);
  });

  it.each([0, 4])("rejects a boss with %i steps", (count) => {
    const pack = clone();
    const step = pack.boss.steps[0];
    pack.boss.steps = Array.from({ length: count }, (_, i) => ({ ...structuredClone(step), id: `b${i}` }));
    expect(accepts(pack)).toBe(false);
  });

  it("rejects an MCQ answer index outside the choices", () => {
    const pack = clone();
    const question = pack.notions[0].questions[0];
    if (question.type !== "mcq") throw new Error("Exemple modifié, la première question doit être un QCM.");
    question.answerIndex = 4;
    expect(accepts(pack)).toBe(false);
  });

  it("rejects a non integer age", () => {
    const pack = clone();
    pack.audience.age = 12.5;
    expect(accepts(pack)).toBe(false);
  });
});

describe("coursePackSchema, the integrity rules", () => {
  it("rejects a duplicated question id", () => {
    const pack = clone();
    pack.notions[1].questions[0].id = pack.notions[0].questions[0].id;
    expect(accepts(pack)).toBe(false);
  });

  it("rejects a question that reuses a notion id", () => {
    const pack = clone();
    pack.notions[0].questions[0].id = pack.notions[0].id;
    expect(accepts(pack)).toBe(false);
  });

  it("rejects a boss step that reuses a question id", () => {
    const pack = clone();
    pack.boss.steps[0].id = pack.notions[0].questions[0].id;
    expect(accepts(pack)).toBe(false);
  });

  it("rejects a boss that targets an unknown notion", () => {
    const pack = clone();
    pack.boss.notionIds = ["n9"];
    expect(accepts(pack)).toBe(false);
  });

  it("rejects a boss that lists the same notion twice", () => {
    const pack = clone();
    pack.boss.notionIds = ["n1", "n1"];
    expect(accepts(pack)).toBe(false);
  });

  it("rejects difficulties out of order", () => {
    const pack = clone();
    pack.notions[0].questions[0].difficulty = "hard";
    expect(accepts(pack)).toBe(false);
  });

  it("rejects an easy question that is not an MCQ", () => {
    const pack = clone();
    pack.notions[0].questions[0] = { ...structuredClone(pack.notions[0].questions[2]), id: "x", difficulty: "easy" };
    expect(accepts(pack)).toBe(false);
  });

  it("rejects a hard question that is not a short answer", () => {
    const pack = clone();
    pack.notions[0].questions[2] = { ...structuredClone(pack.notions[0].questions[0]), id: "x", difficulty: "hard" };
    expect(accepts(pack)).toBe(false);
  });

  it("rejects an MCQ with two identical choices, whatever the case", () => {
    const pack = clone();
    const question = pack.notions[0].questions[0];
    if (question.type !== "mcq") throw new Error("Exemple modifié, la première question doit être un QCM.");
    question.choices[1] = question.choices[0].toUpperCase();
    expect(accepts(pack)).toBe(false);
  });
});

describe("coursePackSchema, the texts shown to the student", () => {
  const withExplanation = (value: string) => {
    const pack = clone();
    pack.notions[0].explanation = value;
    return pack;
  };

  it("rejects an empty or blank short answer", () => {
    const pack = clone();
    const question = pack.notions[0].questions[2];
    if (question.type !== "short") throw new Error("Exemple modifié, la troisième question doit être courte.");
    question.acceptedAnswers = ["   "];
    expect(accepts(pack)).toBe(false);
  });

  it("rejects a text longer than its limit", () => {
    expect(accepts(withExplanation("a".repeat(TEXT_LIMITS.explanation + 1)))).toBe(false);
  });

  it.each([
    ["a web link", "Révise sur https://exemple.fr"],
    ["a javascript link", "Clique javascript:alert(1)"],
    ["a markdown link", "Voir [ici](exemple)"],
    ["an HTML tag", 'Regarde <img src="x" onerror="y">'],
    ["a script tag", "<script>alert(1)</script>"],
    ["a right to left override", "Texte ‮ inversé"],
    ["a zero width space", "Texte​caché"],
  ])("rejects %s", (_, value) => {
    expect(accepts(withExplanation(value))).toBe(false);
  });

  it("keeps mathematical comparisons", () => {
    expect(accepts(withExplanation("Si a < b et b > c, on compare a et c."))).toBe(true);
  });

  it("rejects an identifier with spaces or capitals", () => {
    const pack = clone();
    pack.notions[0].questions[0].id = "Question 1";
    expect(accepts(pack)).toBe(false);
  });

  it("keeps the example well under the size limit", () => {
    expect(JSON.stringify(pythagorasPack).length).toBeLessThan(MAX_PACK_CHARS / 2);
  });
});

describe("parseCoursePack", () => {
  it("returns the pack when it is valid", () => {
    const result = parseCoursePack(pythagorasPack);
    expect(result.ok).toBe(true);
  });

  it("returns a readable message to send back to the model", () => {
    const pack = clone();
    pack.boss.notionIds = ["n9"];
    const result = parseCoursePack(pack);
    if (result.ok) throw new Error("Le pack aurait dû être refusé.");
    expect(result.message).toContain("Notion inconnue : n9");
  });
});

describe("Claude structured output", () => {
  const format = zodOutputFormat(coursePackSchema);

  it("converts the contract to a JSON schema", () => {
    expect(format.type).toBe("json_schema");
    expect(format.parse(JSON.stringify(pythagorasPack))).toEqual(pythagorasPack);
  });

  it("revalidates the integrity rules after generation", () => {
    const pack = clone();
    pack.boss.notionIds = ["n9"];
    expect(() => format.parse(JSON.stringify(pack))).toThrow();
  });
});
