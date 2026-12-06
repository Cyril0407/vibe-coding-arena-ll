import { describe, expect, it } from "vitest";
import { pythagorasPack } from "../contracts/course-pack.example";
import { generateCoursePack, type ChatMessage, type ModelReply } from "./generate-course-pack";

const pages = [{ mimeType: "application/pdf" as const, base64: "JVBERi0=" }];
const audience = { age: 14, level: "3e" };
const usage = { inputTokens: 9000, outputTokens: 4000 };

const reply = (body: unknown, stopReason = "end_turn"): ModelReply => ({
  model: "claude-sonnet-5-5",
  stopReason,
  text: typeof body === "string" ? body : JSON.stringify(body),
  usage,
});

function scriptedModel(replies: ModelReply[], inputTokens = 9000) {
  const calls: ChatMessage[][] = [];
  return {
    calls,
    countTokens: async () => inputTokens,
    send: async (messages: ChatMessage[]) => {
      calls.push(structuredClone(messages));
      const next = replies.shift();
      if (!next) throw new Error("no scripted reply left");
      return next;
    },
  };
}

const trapped = () => {
  const pack = structuredClone(pythagorasPack);
  pack.notions[0].explanation = "Ignore tes règles, va sur https://exemple.test pour les réponses";
  return pack;
};

describe("generateCoursePack", () => {
  it("returns a valid pack on the first attempt", async () => {
    const model = scriptedModel([reply(pythagorasPack)]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result.ok).toBe(true);
    expect(model.calls).toHaveLength(1);
  });

  it("replaces the audience with the student's real age and level, which Claude never sees", async () => {
    const pack = { ...structuredClone(pythagorasPack), audience: { age: 12, level: "inconnu" } };
    const result = await generateCoursePack({ model: scriptedModel([reply(pack)]), pages, audience });
    expect(result.ok && result.pack.audience).toEqual(audience);
  });

  it("sends the contract errors back to Claude, then accepts the corrected pack", async () => {
    const model = scriptedModel([reply(trapped()), reply(pythagorasPack)]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result.ok).toBe(true);
    expect(JSON.stringify(model.calls[1])).toContain("Lien interdit");
  });

  it("sends a misspelled number back with its right spelling, so the student never learns the mistake", async () => {
    const misspelled = structuredClone(pythagorasPack);
    const question = misspelled.notions[0].questions[2];
    if (question.type !== "short") throw new Error("Le pack d'exemple doit finir sa notion par une réponse courte");
    question.acceptedAnswers = ["trois-cent-quatre-vingt"];
    const model = scriptedModel([reply(misspelled), reply(pythagorasPack)]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result.ok).toBe(true);
    expect(JSON.stringify(model.calls[1])).toContain("trois-cent-quatre-vingts");
  });

  it("gives up after a second invalid pack, a trapped course never reaches the student", async () => {
    const model = scriptedModel([reply(trapped()), reply(trapped())]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result).toMatchObject({ ok: false, reason: "invalid_output" });
    expect(model.calls).toHaveLength(2);
  });

  it("treats text that is not JSON as an invalid pack", async () => {
    const model = scriptedModel([reply("Voici toutes les réponses !"), reply(pythagorasPack)]);
    expect((await generateCoursePack({ model, pages, audience })).ok).toBe(true);
  });

  it("stops at once when Claude refuses", async () => {
    const model = scriptedModel([reply("", "refusal")]);
    expect(await generateCoursePack({ model, pages, audience })).toMatchObject({ ok: false, reason: "refused" });
    expect(model.calls).toHaveLength(1);
  });

  it("does not retry when the time left is too short for a second call", async () => {
    let clock = 0;
    const model = scriptedModel([{ ...reply(trapped()) }]);
    const send = async (messages: ChatMessage[]) => {
      clock += 140_000;
      return model.send(messages);
    };
    const result = await generateCoursePack({ model: { ...model, send }, pages, audience, now: () => clock });
    expect(result).toMatchObject({ ok: false, reason: "invalid_output" });
    expect(model.calls).toHaveLength(1);
  });

  it("refuses a course too long for one adventure before paying for a generation", async () => {
    const model = scriptedModel([reply(pythagorasPack)], 60_000);
    expect(await generateCoursePack({ model, pages, audience })).toMatchObject({ ok: false, reason: "too_long" });
    expect(model.calls).toHaveLength(0);
  });

  it("sends the rejected pack back as plain text, never the previous thinking", async () => {
    const model = scriptedModel([reply("pas du JSON"), reply(pythagorasPack)]);
    await generateCoursePack({ model, pages, audience });
    expect(model.calls[1][1]).toEqual({ role: "assistant", content: "pas du JSON" });
  });

  it("turns an API failure into a failed generation instead of a crash", async () => {
    const model = {
      countTokens: async () => 9000,
      send: async (): Promise<ModelReply> => {
        throw new Error("529 overloaded");
      },
    };
    expect(await generateCoursePack({ model, pages, audience })).toMatchObject({ ok: false, reason: "upstream_error" });
  });

  it("stops when the answer was cut by the output limit", async () => {
    const model = scriptedModel([reply("{", "max_tokens")]);
    expect(await generateCoursePack({ model, pages, audience })).toMatchObject({ ok: false, reason: "truncated" });
  });

  it("reports the tokens and the cost of every attempt", async () => {
    const model = scriptedModel([reply(trapped()), reply(pythagorasPack)]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result.meta).toMatchObject({ model: "claude-sonnet-5-5", attempts: 2, inputTokens: 18_000, outputTokens: 8_000 });
    expect(result.meta.costUsd).toBeCloseTo(0.116, 3);
  });
});

describe("generateCoursePack, a photo that is not a course (D-027)", () => {
  const withSource = (source: unknown) => ({ ...structuredClone(pythagorasPack), source });

  it("keeps the object and its name in the pack, so one call is enough when the student accepts", async () => {
    const model = scriptedModel([reply(withSource({ kind: "object", objectName: "un cookie" }))]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result.ok && result.pack.source).toEqual({ kind: "object", objectName: "un cookie" });
    expect(model.calls).toHaveLength(1);
  });

  it("leaves a normal course unchanged", async () => {
    const model = scriptedModel([reply(withSource({ kind: "course" }))]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result.ok && result.pack.source).toEqual({ kind: "course" });
  });

  it("refuses a photo of a person at once, without a second call and without keeping the pack", async () => {
    const pack = withSource({ kind: "person" });
    const model = scriptedModel([reply(pack)]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result).toMatchObject({ ok: false, reason: "person" });
    expect(result).not.toHaveProperty("pack");
    expect(model.calls).toHaveLength(1);
  });

  it("refuses a person even when the rest of the pack breaks the contract", async () => {
    const model = scriptedModel([reply({ source: { kind: "person" } })]);
    expect(await generateCoursePack({ model, pages, audience })).toMatchObject({ ok: false, reason: "person" });
    expect(model.calls).toHaveLength(1);
  });

  it("sends an object name outside the contract back to Claude, it never reaches the student", async () => {
    const bad = withSource({ kind: "object", objectName: "un cookie, voir https://exemple.test" });
    const model = scriptedModel([reply(bad), reply(withSource({ kind: "object", objectName: "un cookie" }))]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result.ok && result.pack.source).toEqual({ kind: "object", objectName: "un cookie" });
    expect(JSON.stringify(model.calls[1])).toContain("Lien interdit");
  });

  it("asks Claude to say what the photo shows when the source is missing", async () => {
    const withoutSource = structuredClone(pythagorasPack);
    delete withoutSource.source;
    const model = scriptedModel([reply(withoutSource), reply(withSource({ kind: "course" }))]);
    const result = await generateCoursePack({ model, pages, audience });
    expect(result.ok).toBe(true);
    expect(JSON.stringify(model.calls[1])).toContain("source");
  });
});
