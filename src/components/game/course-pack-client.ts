import { objectNameOf, parseCoursePack, type CoursePack } from "../../lib/contracts/course-pack";
import { pythagorasPack } from "../../lib/contracts/course-pack.example";

export type Audience = CoursePack["audience"];
export type CoursePackResult =
  /** packId is null when the server could not archive a pack it still delivered (it was already paid). */
  | { ok: true; packId: string | null; pack: CoursePack; cached: boolean }
  | { ok: false; code: string; message: string };

export interface CoursePackClient {
  submit(pages: File[], audience: Audience): Promise<CoursePackResult>;
}

export type CoursePackErrorAction = "photo" | "reconnect" | "profile" | "demo" | "retry-or-demo";

const ERROR_ACTIONS: Readonly<Record<string, CoursePackErrorAction>> = {
  empty: "photo",
  too_many_pages: "photo",
  too_large: "photo",
  too_long: "photo",
  unsupported_type: "photo",
  not_signed_in: "reconnect",
  profile_missing: "profile",
  rate_limited: "demo",
  person_photo: "photo",
  generation_failed: "retry-or-demo",
};

export function getErrorAction(code: string): CoursePackErrorAction {
  return Object.hasOwn(ERROR_ACTIONS, code) ? ERROR_ACTIONS[code] : "retry-or-demo";
}

export function generationFailed(): CoursePackResult {
  return {
    ok: false,
    code: "generation_failed",
    message: "L’IA n’a pas pu préparer ce cours. Réessaie ou joue avec le cours de démonstration.",
  };
}

/** Treat every response as untrusted, including a locally replayed course. */
export function validateCoursePackResult(value: unknown): CoursePackResult {
  if (typeof value !== "object" || value === null || !("ok" in value)) return generationFailed();
  if (value.ok === false && "code" in value && typeof value.code === "string" && "message" in value && typeof value.message === "string") {
    return { ok: false, code: value.code, message: value.message };
  }
  if (value.ok !== true || !("pack" in value) || !("packId" in value) || (value.packId !== null && typeof value.packId !== "string") || !("cached" in value) || typeof value.cached !== "boolean") {
    return generationFailed();
  }
  const parsed = parseCoursePack(value.pack);
  return parsed.ok ? { ok: true, packId: value.packId, pack: parsed.pack, cached: value.cached } : generationFailed();
}

/** The line shown under the scan screen. An object photographed again is not "your course" (D-027). */
export function resultNotice(result: Extract<CoursePackResult, { ok: true }>, usedFallback: boolean, isLive: boolean): string {
  if (usedFallback) return "L’attente a dépassé deux minutes : l’aventure continue avec le cours de démonstration Pythagore.";
  if (!isLive) return "Cours de démonstration · Pythagore";
  if (!result.cached) return "";
  return objectNameOf(result.pack) ? "Ton aventure était déjà prête." : "Ton cours était déjà prêt.";
}

export function demoCourseResult(audience: Audience): CoursePackResult {
  return validateCoursePackResult({
    ok: true,
    packId: "demo-pythagoras",
    pack: { ...structuredClone(pythagorasPack), audience: { ...audience } },
    cached: false,
  });
}

export function createMockClient(options: { delayMs?: number } = {}): CoursePackClient {
  return {
    async submit(_pages, audience) {
      await new Promise<void>((resolve) => setTimeout(resolve, options.delayMs ?? 3_000));
      return demoCourseResult(audience);
    },
  };
}

export const mockClient: CoursePackClient = createMockClient();

export interface LiveClientDependencies {
  getAccessToken(): Promise<string | null>;
  /** The shrinkPhotos export owned by Cyril; no replacement compressor belongs in the UI. */
  shrinkPhotos(files: File[]): Promise<File[]>;
  fetch?: typeof globalThis.fetch;
  signal?: AbortSignal;
}

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

/** Bind Cyril’s browser session and shrinkPhotos once those modules are available. */
export function createLiveClient(deps: LiveClientDependencies): CoursePackClient {
  return {
    async submit(pages) {
      try {
        if (deps.signal?.aborted) return generationFailed();
        const token = await deps.getAccessToken();
        if (deps.signal?.aborted) return generationFailed();
        if (!token) return { ok: false, code: "not_signed_in", message: "Session expirée. Reconnecte ton personnage." };
        if (pages.length === 0 || pages.some((page) => page.size === 0)) {
          return { ok: false, code: "empty", message: "Aucune page reçue, ou une page est vide." };
        }
        if (pages.length > 10 || (pages.length > 1 && pages.some((page) => page.type === "application/pdf"))) {
          return { ok: false, code: "too_many_pages", message: "Envoie 1 à 10 photos, ou un seul PDF." };
        }
        if (pages.some((page) => !page.type.startsWith("image/") && page.type !== "application/pdf")) {
          return { ok: false, code: "unsupported_type", message: "Envoie des photos ou un PDF." };
        }
        let prepared: File[];
        try {
          prepared = await deps.shrinkPhotos(pages);
        } catch (failure) {
          const message = failure instanceof Error && failure.message ? failure.message : "Une photo n’a pas pu être lue. Reprends-la avec l’appareil photo.";
          return { ok: false, code: "unsupported_type", message };
        }
        if (deps.signal?.aborted) return generationFailed();
        if (prepared.reduce((total, page) => total + page.size, 0) > MAX_UPLOAD_BYTES) {
          return { ok: false, code: "too_large", message: "L’envoi dépasse 4 Mo. Envoie moins de pages ou un PDF plus léger." };
        }
        const body = new FormData();
        prepared.forEach((page) => body.append("pages", page, page.name));
        const response = await (deps.fetch ?? globalThis.fetch)("/api/course-packs", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body,
          signal: deps.signal,
        });
        // A Vercel refusal (413 above 4.5 MB, 504) is a text page, not the JSON of the route.
        const data: unknown = await response.json().catch(() => null);
        if (data === null && response.status === 413) {
          return { ok: false, code: "too_large", message: "L’envoi est trop lourd. Envoie moins de pages ou un PDF plus léger." };
        }
        if (deps.signal?.aborted) return generationFailed();
        return validateCoursePackResult(data);
      } catch {
        return generationFailed();
      }
    },
  };
}

/** A missing browser connection still offers the preloaded course. */
export const liveClient: CoursePackClient = {
  async submit() {
    return {
      ok: false,
      code: "generation_failed",
      message: "La connexion au service de cours n’est pas encore disponible. Joue avec le cours de démonstration.",
    };
  },
};

/** A configured deployment uses real courses; an explicit mock switch keeps rehearsals offline. */
export function isLiveCourseMode(): boolean {
  if (process.env.NEXT_PUBLIC_COURSE_PACK_CLIENT === "mock") return false;
  return process.env.NEXT_PUBLIC_COURSE_PACK_CLIENT === "live"
    || Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

export function getCoursePackClient(deps?: LiveClientDependencies): CoursePackClient {
  return isLiveCourseMode()
    ? deps ? createLiveClient(deps) : liveClient
    : mockClient;
}

/** One page takes 45 to 60 s and ten pages about 2 minutes (D-023), the route stops at 300 s. */
export const GENERATION_TIMEOUT_MS = 125_000;

export interface GenerationOutcome {
  result: CoursePackResult;
  usedFallback: boolean;
}

/** Resolve once; a late server response cannot replace the course already being played. */
export function submitWithFallback(
  client: CoursePackClient,
  pages: File[],
  audience: Audience,
  options: { timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<GenerationOutcome> {
  if (options.signal?.aborted) return Promise.resolve({ result: generationFailed(), usedFallback: false });
  return new Promise((resolve) => {
    let finished = false;
    const settle = (outcome: GenerationOutcome) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      options.signal?.removeEventListener("abort", onAbort);
      resolve(outcome);
    };
    const onAbort = () => settle({ result: generationFailed(), usedFallback: false });
    const timer = setTimeout(
      () => settle({ result: demoCourseResult(audience), usedFallback: true }),
      options.timeoutMs ?? GENERATION_TIMEOUT_MS,
    );
    options.signal?.addEventListener("abort", onAbort, { once: true });
    if (options.signal?.aborted) {
      onAbort();
      return;
    }
    Promise.resolve()
      .then(() => finished ? generationFailed() : client.submit(pages, audience))
      .then((result) => {
        settle({ result: validateCoursePackResult(result), usedFallback: false });
      })
      .catch(() => {
        settle({ result: generationFailed(), usedFallback: false });
      });
  });
}
