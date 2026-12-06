import { afterEach, describe, expect, it, vi } from "vitest";
import { pythagorasPack } from "../../lib/contracts/course-pack.example";
import {
  createLiveClient,
  createMockClient,
  demoCourseResult,
  resultNotice,
  getCoursePackClient,
  isLiveCourseMode,
  getErrorAction,
  liveClient,
  mockClient,
  submitWithFallback,
  validateCoursePackResult,
  type CoursePackClient,
  type CoursePackErrorAction,
  type CoursePackResult,
} from "./course-pack-client";

const audience = { age: 14, level: "3e" };
const photo = () => new File(["photo"], "cours.jpg", { type: "image/jpeg" });
const success = () => ({ ok: true, packId: "pack-1", cached: true, pack: structuredClone(pythagorasPack) });

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("mock course client", () => {
  it("waits a few seconds, adapts the audience, and leaves the shared example intact", async () => {
    vi.useFakeTimers();
    const pending = mockClient.submit([photo()], audience);
    let settled = false;
    void pending.then(() => { settled = true; });
    await vi.advanceTimersByTimeAsync(2_999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    const result = await pending;
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Mock failed");
    expect(result.pack.audience).toEqual(audience);
    expect(result.pack.title).toBe(pythagorasPack.title);
    result.pack.notions[0].title = "Titre modifié";
    expect(pythagorasPack.notions[0].title).not.toBe("Titre modifié");
    expect(pythagorasPack.audience).toEqual({ age: 13, level: "4e" });
  });

  it("revalidates even a locally generated pack", async () => {
    vi.useFakeTimers();
    const pending = createMockClient({ delayMs: 1 }).submit([], { age: 1, level: "4e" });
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toMatchObject({ ok: false, code: "generation_failed" });
  });

  it("selects mock by default and requires live to be explicit", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", undefined);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", undefined);
    vi.stubEnv("NEXT_PUBLIC_COURSE_PACK_CLIENT", undefined);
    expect(getCoursePackClient()).toBe(mockClient);
    vi.stubEnv("NEXT_PUBLIC_COURSE_PACK_CLIENT", "live");
    expect(getCoursePackClient()).toBe(liveClient);
  });

  it("uses real courses when Supabase is configured, unless a rehearsal explicitly asks for mock", () => {
    vi.stubEnv("NEXT_PUBLIC_COURSE_PACK_CLIENT", undefined);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "public-test-key");
    expect(isLiveCourseMode()).toBe(true);
    expect(getCoursePackClient()).toBe(liveClient);
    vi.stubEnv("NEXT_PUBLIC_COURSE_PACK_CLIENT", "mock");
    expect(isLiveCourseMode()).toBe(false);
    expect(getCoursePackClient()).toBe(mockClient);
  });
});

describe("response validation and error actions", () => {
  const cases: [string, CoursePackErrorAction][] = [
    ["empty", "photo"],
    ["too_many_pages", "photo"],
    ["too_large", "photo"],
    ["too_long", "photo"],
    ["unsupported_type", "photo"],
    ["not_signed_in", "reconnect"],
    ["profile_missing", "profile"],
    ["rate_limited", "demo"],
    ["person_photo", "photo"],
    ["generation_failed", "retry-or-demo"],
    ["new_server_error", "retry-or-demo"],
    ["toString", "retry-or-demo"],
  ];

  it.each(cases)("handles %s and preserves its French message", (code, action) => {
    const response = { ok: false, code, message: "Message exact reçu du serveur." };
    expect(getErrorAction(code)).toBe(action);
    expect(validateCoursePackResult(response)).toEqual(response);
  });

  it("never lets a pack flagged as a photo of a person reach the screens (D-027)", () => {
    const person = success();
    expect(validateCoursePackResult({ ...person, pack: { ...person.pack, source: { kind: "person" } } }))
      .toMatchObject({ ok: false, code: "generation_failed" });
  });

  it("tells a student who sends the same object again that the adventure, not the course, was ready (D-027)", () => {
    const course = { ...success(), ok: true as const };
    const object = { ...course, pack: { ...course.pack, source: { kind: "object" as const, objectName: "un cookie" } } };
    expect(resultNotice(object, false, true)).toBe("Ton aventure était déjà prête.");
    expect(resultNotice(course, false, true)).toBe("Ton cours était déjà prêt.");
    expect(resultNotice({ ...course, cached: false }, false, true)).toBe("");
  });

  it("rejects an invalid pack as generation_failed", () => {
    const invalid = success();
    invalid.pack.notions = [];
    expect(validateCoursePackResult(invalid)).toMatchObject({ ok: false, code: "generation_failed" });
    expect(validateCoursePackResult({ ...success(), cached: "yes" })).toMatchObject({ ok: false, code: "generation_failed" });
    expect(validateCoursePackResult(null)).toMatchObject({ ok: false, code: "generation_failed" });
  });
});

describe("live course client", () => {
  it("shows the photo reader's own message and sends nothing when a photo cannot be read", async () => {
    const shrinkPhotos = vi.fn(async (): Promise<File[]> => {
      throw new Error("La photo 2 n'a pas pu être lue par le navigateur. Reprends-la avec l'appareil photo.");
    });
    const fetcher = vi.fn<typeof fetch>();
    const client = createLiveClient({ getAccessToken: async () => "student-token", shrinkPhotos, fetch: fetcher });
    const result = await client.submit([photo(), photo()], audience);
    expect(result).toEqual({ ok: false, code: "unsupported_type", message: "La photo 2 n'a pas pu être lue par le navigateur. Reprends-la avec l'appareil photo." });
    expect(getErrorAction("unsupported_type")).toBe("photo");
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("shrinks pages once, sends repeated multipart pages with Bearer, and omits audience", async () => {
    const controller = new AbortController();
    const input = [photo(), photo()];
    const reduced = [new File(["small-1"], "page-1.jpg", { type: "image/jpeg" }), new File(["small-2"], "page-2.jpg", { type: "image/jpeg" })];
    const shrinkPhotos = vi.fn(async () => reduced);
    const fetcher = vi.fn<typeof fetch>(async () => Response.json(success()));
    const client = createLiveClient({ getAccessToken: async () => "student-token", shrinkPhotos, fetch: fetcher, signal: controller.signal });
    const result = await client.submit(input, audience);
    expect(shrinkPhotos).toHaveBeenCalledExactlyOnceWith(input);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, options] = fetcher.mock.calls[0];
    expect(url).toBe("/api/course-packs");
    expect(options?.headers).toEqual({ Authorization: "Bearer student-token" });
    expect(options?.method).toBe("POST");
    expect(options?.signal).toBe(controller.signal);
    expect(options?.body).toBeInstanceOf(FormData);
    const body = options?.body as FormData;
    expect(Array.from(body.keys())).toEqual(["pages", "pages"]);
    expect(body.getAll("pages").map((file) => (file as File).name)).toEqual(["page-1.jpg", "page-2.jpg"]);
    expect(result).toMatchObject({ ok: true, cached: true, packId: "pack-1" });
  });

  it("does not start an already cancelled upload", async () => {
    const controller = new AbortController();
    controller.abort();
    const getAccessToken = vi.fn(async () => "token");
    const shrinkPhotos = vi.fn(async (pages: File[]) => pages);
    const fetcher = vi.fn<typeof fetch>();
    const client = createLiveClient({ getAccessToken, shrinkPhotos, fetch: fetcher, signal: controller.signal });
    expect(await client.submit([photo()], audience)).toMatchObject({ ok: false, code: "generation_failed" });
    expect(getAccessToken).not.toHaveBeenCalled();
    expect(shrinkPhotos).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("does not shrink or POST when cancelled while waiting for the token", async () => {
    const controller = new AbortController();
    let provideToken: (token: string) => void = () => { throw new Error("Token not requested"); };
    const getAccessToken = () => new Promise<string>((resolve) => { provideToken = resolve; });
    const shrinkPhotos = vi.fn(async (pages: File[]) => pages);
    const fetcher = vi.fn<typeof fetch>();
    const client = createLiveClient({ getAccessToken, shrinkPhotos, fetch: fetcher, signal: controller.signal });
    const pending = client.submit([photo()], audience);
    controller.abort();
    provideToken("token");
    expect(await pending).toMatchObject({ ok: false, code: "generation_failed" });
    expect(shrinkPhotos).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("does not POST when cancelled while shrinking photos", async () => {
    const controller = new AbortController();
    let providePhotos: (pages: File[]) => void = () => { throw new Error("Photos not requested"); };
    const shrinkPhotos = () => new Promise<File[]>((resolve) => { providePhotos = resolve; });
    const fetcher = vi.fn<typeof fetch>();
    const client = createLiveClient({ getAccessToken: async () => "token", shrinkPhotos, fetch: fetcher, signal: controller.signal });
    const pages = [photo()];
    const pending = client.submit(pages, audience);
    await Promise.resolve();
    controller.abort();
    providePhotos(pages);
    expect(await pending).toMatchObject({ ok: false, code: "generation_failed" });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("does not upload when no session exists", async () => {
    const shrinkPhotos = vi.fn(async (pages: File[]) => pages);
    const fetcher = vi.fn<typeof fetch>();
    const client = createLiveClient({ getAccessToken: async () => null, shrinkPhotos, fetch: fetcher });
    expect(await client.submit([photo()], audience)).toMatchObject({ ok: false, code: "not_signed_in" });
    expect(shrinkPhotos).not.toHaveBeenCalled();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("rejects more than 4 MiB after shrinking, before network upload", async () => {
    const fetcher = vi.fn<typeof fetch>();
    const client = createLiveClient({
      getAccessToken: async () => "token",
      shrinkPhotos: async () => [new File([new Uint8Array(4 * 1024 * 1024 + 1)], "big.jpg", { type: "image/jpeg" })],
      fetch: fetcher,
    });
    expect(await client.submit([photo()], audience)).toMatchObject({ ok: false, code: "too_large" });
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("keeps response messages and turns invalid JSON or transport failures into a recoverable error", async () => {
    const error = { ok: false, code: "too_long", message: "Envoie seulement le chapitre à réviser." };
    const deps = { getAccessToken: async () => "token", shrinkPhotos: async (pages: File[]) => pages };
    expect(await createLiveClient({ ...deps, fetch: async () => Response.json(error, { status: 413 }) }).submit([photo()], audience)).toEqual(error);
    expect(await createLiveClient({ ...deps, fetch: async () => new Response("Bad Gateway", { status: 502 }) }).submit([photo()], audience)).toMatchObject({ ok: false, code: "generation_failed" });
    expect(await createLiveClient({ ...deps, fetch: async () => { throw new Error("offline"); } }).submit([photo()], audience)).toMatchObject({ ok: false, code: "generation_failed" });
  });
});

describe("two minute fallback", () => {
  it("resolves cancellation immediately and cleans up its deadline and listener", async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const removeListener = vi.spyOn(controller.signal, "removeEventListener");
    const submit = vi.fn(() => new Promise<CoursePackResult>(() => {}));
    const pending = submitWithFallback({ submit }, [photo()], audience, { signal: controller.signal });
    await Promise.resolve();
    expect(submit).toHaveBeenCalledTimes(1);
    controller.abort();
    expect(await pending).toMatchObject({ result: { ok: false, code: "generation_failed" }, usedFallback: false });
    expect(vi.getTimerCount()).toBe(0);
    expect(removeListener).toHaveBeenCalledWith("abort", expect.any(Function));
  });

  it("does not submit when already cancelled", async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    controller.abort();
    const submit = vi.fn(async () => demoCourseResult(audience));
    expect(await submitWithFallback({ submit }, [], audience, { signal: controller.signal })).toMatchObject({ result: { ok: false, code: "generation_failed" }, usedFallback: false });
    expect(submit).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps the timeout fallback when the caller aborts after the deadline", async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    const removeListener = vi.spyOn(controller.signal, "removeEventListener");
    const pending = submitWithFallback({ submit: () => new Promise<CoursePackResult>(() => {}) }, [], audience, { signal: controller.signal });
    await vi.advanceTimersByTimeAsync(125_000);
    controller.abort();
    expect(await pending).toEqual({ result: demoCourseResult(audience), usedFallback: true });
    expect(vi.getTimerCount()).toBe(0);
    expect(removeListener).toHaveBeenCalledWith("abort", expect.any(Function));
  });

  it("uses Pythagoras at exactly 125 seconds and ignores a late live response", async () => {
    vi.useFakeTimers();
    let resolveLive: (value: CoursePackResult) => void = () => { throw new Error("Client not started"); };
    const client: CoursePackClient = { submit: () => new Promise((resolve) => { resolveLive = resolve; }) };
    const pending = submitWithFallback(client, [photo()], audience);
    let settled = false;
    void pending.then(() => { settled = true; });
    await vi.advanceTimersByTimeAsync(124_999);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    const result = await pending;
    expect(result).toEqual({ result: demoCourseResult(audience), usedFallback: true });
    resolveLive({ ok: false, code: "generation_failed", message: "Trop tard" });
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toEqual(result);
  });

  it("clears the deadline for an on-time response", async () => {
    vi.useFakeTimers();
    const client = createMockClient({ delayMs: 10 });
    const pending = submitWithFallback(client, [], audience);
    await vi.advanceTimersByTimeAsync(10);
    expect(await pending).toEqual({ result: demoCourseResult(audience), usedFallback: false });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("catches a rejected request without leaving a pending deadline", async () => {
    vi.useFakeTimers();
    const pending = submitWithFallback({ submit: async () => { throw new Error("offline"); } }, [], audience);
    expect(await pending).toMatchObject({ result: { ok: false, code: "generation_failed" }, usedFallback: false });
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("gardien, retours réels de la route", () => {
  it("keeps a paid pack that the server could not archive (packId null)", () => {
    const result = validateCoursePackResult({ ...success(), packId: null, cached: false });
    expect(result).toMatchObject({ ok: true, packId: null, cached: false });
  });

  it("reads the Vercel 413 text page as too_large, not as a generic failure", async () => {
    const deps = { getAccessToken: async () => "jeton", shrinkPhotos: async (files: File[]) => files };
    const tooLarge = async () => new Response("Request Entity Too Large", { status: 413 });
    expect(await createLiveClient({ ...deps, fetch: tooLarge }).submit([photo()], audience)).toMatchObject({ ok: false, code: "too_large" });
  });

  it("waits for a real course that takes 90 seconds instead of switching to Pythagoras", async () => {
    vi.useFakeTimers();
    let resolveLive: (value: CoursePackResult) => void = () => { throw new Error("Client not started"); };
    const client: CoursePackClient = { submit: () => new Promise((resolve) => { resolveLive = resolve; }) };
    const pending = submitWithFallback(client, [photo()], audience);
    await vi.advanceTimersByTimeAsync(90_000);
    resolveLive(success() as CoursePackResult);
    expect(await pending).toMatchObject({ result: { ok: true, packId: "pack-1" }, usedFallback: false });
  });
});
