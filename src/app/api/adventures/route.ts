import { createAdventureProgressStore } from "@/lib/supabase/adventure-progress";
import { handleReadAdventure, handleSaveAdventure, type ProgressResponse } from "@/lib/supabase/handle-adventure-progress";
import { createServerClient, verifyStudent } from "@/lib/supabase/server";

const MAX_BODY_BYTES = 2 * 1024 * 1024;
const tokenOf = (request: Request) => /^bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;
const reply = (response: ProgressResponse) => Response.json(response.body, { status: response.status, headers: { "Cache-Control": "no-store" } });
const unavailable = () => reply({ status: 503, body: { ok: false, code: "save_unavailable", message: "La sauvegarde en ligne est indisponible. Ta sauvegarde sur cet appareil reste disponible." } });

function dependencies() {
  const client = createServerClient();
  return { verifyUser: (token: string) => verifyStudent(client, token), store: createAdventureProgressStore(client) };
}

/** Read the stream with a hard bound even when Content-Length is absent or forged. */
async function readJson(request: Request): Promise<{ ok: true; value: unknown } | { ok: false; status: number }> {
  const declaredLength = Number(request.headers.get("content-length"));
  if (declaredLength > MAX_BODY_BYTES) return { ok: false, status: 413 };
  if (!request.body) return { ok: false, status: 400 };
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let raw = "";
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > MAX_BODY_BYTES) { await reader.cancel(); return { ok: false, status: 413 }; }
      raw += decoder.decode(chunk.value, { stream: true });
    }
    raw += decoder.decode();
    const value: unknown = JSON.parse(raw);
    return { ok: true, value };
  } catch {
    return { ok: false, status: 400 };
  } finally {
    reader.releaseLock();
  }
}

export async function GET(request: Request): Promise<Response> {
  try {
    return reply(await handleReadAdventure(tokenOf(request), new URL(request.url).searchParams.get("id") ?? undefined, dependencies()));
  } catch { return unavailable(); }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await readJson(request);
    if (!body.ok) return reply({ status: body.status, body: { ok: false, code: body.status === 413 ? "too_large" : "invalid_json", message: body.status === 413 ? "Cette sauvegarde est trop volumineuse." : "Cette sauvegarde n’a pas pu être lue." } });
    return reply(await handleSaveAdventure(tokenOf(request), body.value, dependencies()));
  } catch { return unavailable(); }
}
