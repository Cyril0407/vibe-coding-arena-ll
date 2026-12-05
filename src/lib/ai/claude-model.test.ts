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

describe("createClaudeModel", () => {
  it("stops a stream that keeps going after its headers once the time is up", async () => {
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const { createClaudeModel } = await import("./claude-model");
    // Un serveur qui envoie ses en-têtes et le début du message, puis ne finit jamais.
    const endlessFetch = async (_url: unknown, init?: RequestInit) => {
      const body = new ReadableStream<Uint8Array>({
        start(controller) {
          const start = { type: "message_start", message: { id: "m", type: "message", role: "assistant", model: "x", content: [], stop_reason: null, usage: { input_tokens: 1, output_tokens: 0 } } };
          controller.enqueue(new TextEncoder().encode(`event: message_start\ndata: ${JSON.stringify(start)}\n\n`));
          init?.signal?.addEventListener("abort", () => controller.error(init.signal?.reason));
        },
      });
      return new Response(body, { status: 200, headers: { "content-type": "text/event-stream" } });
    };
    const model = createClaudeModel(new Anthropic({ apiKey: "essai", maxRetries: 0, fetch: endlessFetch as never }));

    const started = Date.now();
    await expect(model.send([{ role: "user", content: "x" }], { timeoutMs: 1_000 })).rejects.toThrow();
    expect(Date.now() - started).toBeLessThan(5_000);
  }, 10_000);
});
