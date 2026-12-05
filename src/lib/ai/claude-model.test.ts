import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { finalText } = await import("./claude-model");

describe("finalText", () => {
  it("joins the text blocks of a normal answer", () => {
    expect(finalText([{ type: "text", text: '{"a":', citations: null }, { type: "text", text: "1}", citations: null }] as never)).toBe(
      '{"a":1}',
    );
  });

  it("keeps only the text written after the last model switch", () => {
    const content = [
      { type: "text", text: "Je ne peux pas", citations: null },
      { type: "fallback" },
      { type: "text", text: '{"ok":true}', citations: null },
    ];
    expect(finalText(content as never)).toBe('{"ok":true}');
  });
});
