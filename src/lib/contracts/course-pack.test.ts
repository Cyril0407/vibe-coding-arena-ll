import { describe, expect, it } from "vitest";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { coursePackSchema, type CoursePack } from "./course-pack";
import { pythagorasPack } from "./course-pack.example";

const clone = (): CoursePack => structuredClone(pythagorasPack);

describe("coursePackSchema", () => {
  it("accepts the Pythagoras example", () => {
    expect(coursePackSchema.safeParse(pythagorasPack).success).toBe(true);
  });

  it("rejects a duplicated question id", () => {
    const pack = clone();
    pack.notions[1].questions[0].id = pack.notions[0].questions[0].id;
    expect(coursePackSchema.safeParse(pack).success).toBe(false);
  });

  it("rejects a boss that targets an unknown notion", () => {
    const pack = clone();
    pack.boss.notionIds = ["n9"];
    expect(coursePackSchema.safeParse(pack).success).toBe(false);
  });

  it("rejects an MCQ answer index outside the choices", () => {
    const pack = clone();
    const question = pack.notions[0].questions[0];
    if (question.type !== "mcq") throw new Error("Exemple modifié, la première question doit être un QCM.");
    question.answerIndex = 4;
    expect(coursePackSchema.safeParse(pack).success).toBe(false);
  });

  it("rejects a notion without exactly three questions", () => {
    const pack = clone();
    pack.notions[0].questions.pop();
    expect(coursePackSchema.safeParse(pack).success).toBe(false);
  });

  it("converts to a structured output format for the Claude API", () => {
    const format = zodOutputFormat(coursePackSchema);
    expect(format.type).toBe("json_schema");
    expect(format.parse(JSON.stringify(pythagorasPack))).toEqual(pythagorasPack);
  });
});
