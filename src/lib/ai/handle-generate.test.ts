import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { pythagorasPack } from "../contracts/course-pack.example";
import { COURSE_PACK_SCHEMA_VERSION, type CoursePack } from "../contracts/course-pack";
import { handleGenerate, type GenerateDeps } from "./handle-generate";
import type { GenerationResult } from "./generate-course-pack";

const MB = 1024 * 1024;
const STUDENT = "11111111-1111-1111-1111-111111111111";
const meta = { model: "claude-sonnet-5-5", attempts: 1, inputTokens: 9000, outputTokens: 4000, costUsd: 0.116, durationMs: 1 };

const pdfFile = (body = "%PDF-1.7 un cours de maths") => new File([body], "cours.pdf", { type: "application/pdf" });

type StoreOptions = { generationsLastHour?: number; generationsLastDay?: number; profile?: boolean; level?: string };

function fakeStore(options: StoreOptions = {}) {
  const packs = new Map<string, CoursePack>();
  const events: { id: string; ownerId: string }[] = [];
  let nextEvent = 0;
  const profile = { level: options.level ?? "3e" };
  return {
    packs,
    events,
    profile,
    findProfile: async (id: string) => (options.profile === false ? null : { id, age: 14, level: profile.level }),
    findPack: async (ownerId: string, fingerprint: string) => {
      const pack = packs.get(`${ownerId}:${fingerprint}`);
      return pack ? { id: "pack-1", pack } : null;
    },
    countGenerations: async (ownerId: string | null) =>
      (ownerId === null ? (options.generationsLastDay ?? 0) : (options.generationsLastHour ?? 0)) + events.length,
    recordGeneration: async (ownerId: string) => {
      nextEvent += 1;
      events.push({ id: `event-${nextEvent}`, ownerId });
      return `event-${nextEvent}`;
    },
    cancelGeneration: async (generationId: string) => {
      const index = events.findIndex((event) => event.id === generationId);
      if (index >= 0) events.splice(index, 1);
    },
    savePack: async (ownerId: string, fingerprint: string, pack: CoursePack) => {
      packs.set(`${ownerId}:${fingerprint}`, pack);
      return "pack-1";
    },
  };
}

function setup(store = fakeStore(), result: GenerationResult = { ok: true, pack: pythagorasPack, meta }) {
  const generated: unknown[] = [];
  const deps: GenerateDeps = {
    verifyUser: async (token) => (token === "jeton-valide" ? STUDENT : null),
    store,
    generate: async (course, audience) => {
      generated.push({ course, audience });
      return result;
    },
    limits: { perStudentPerHour: 10, perAppPerDay: 150 },
    now: () => Date.parse("2026-12-06T10:00:00Z"),
  };
  return { deps, store, generated };
}

let fileReads = 0;
const call = (deps: GenerateDeps, file: File | File[] | null = pdfFile(), token: string | null = "jeton-valide") =>
  handleGenerate(
    {
      accessToken: token,
      readPages: async () => {
        fileReads += 1;
        return file === null ? [] : Array.isArray(file) ? file : [file];
      },
    },
    deps,
  );

describe("handleGenerate", () => {
  it("refuses a request without a signed-in student, before reading the upload", async () => {
    const { deps, generated } = setup();
    fileReads = 0;
    expect((await call(deps, pdfFile(), null)).status).toBe(401);
    expect((await call(deps, pdfFile(), "jeton-forge")).status).toBe(401);
    expect(generated).toHaveLength(0);
    expect(fileReads).toBe(0);
  });

  it("refuses a student who has not created a profile yet", async () => {
    const { deps } = setup(fakeStore({ profile: false }));
    expect((await call(deps)).status).toBe(409);
  });

  it("refuses a profile whose level the contract would reject, before any paid call", async () => {
    const { deps, generated } = setup(fakeStore({ level: "voir www.triche.test" }));
    expect((await call(deps)).status).toBe(409);
    expect(generated).toHaveLength(0);
  });

  it("answers 413 when the course is too long for one adventure", async () => {
    const tooLong: GenerationResult = { ok: false, reason: "too_long", meta: { ...meta, attempts: 0 } };
    const { deps } = setup(fakeStore(), tooLong);
    expect((await call(deps)).status).toBe(413);
  });

  it("refuses a request without a file", async () => {
    const { deps } = setup();
    expect((await call(deps, null)).status).toBe(400);
  });

  it("refuses a fake PDF, a script renamed with the PDF type", async () => {
    const { deps, generated } = setup();
    const response = await call(deps, new File(["<script>alert(1)</script>"], "cours.pdf", { type: "application/pdf" }));
    expect(response.status).toBe(415);
    expect(response.body).toMatchObject({ ok: false, code: "unsupported_type" });
    expect(generated).toHaveLength(0);
  });

  it("accepts several photos and sends them in order", async () => {
    const jpeg = (name: string) => new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2])], name, { type: "image/jpeg" });
    const { deps, generated } = setup();
    expect((await call(deps, [jpeg("p1.jpg"), jpeg("p2.jpg")])).status).toBe(200);
    expect((generated[0] as { course: unknown[] }).course).toHaveLength(2);
  });

  it("refuses an eleventh photo", async () => {
    const jpeg = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], "p.jpg", { type: "image/jpeg" });
    const { deps } = setup();
    expect((await call(deps, Array(11).fill(jpeg))).status).toBe(400);
  });

  it("refuses a file of 11 MB", async () => {
    const { deps, generated } = setup();
    const response = await call(deps, new File([new Uint8Array(11 * MB)], "cours.pdf", { type: "application/pdf" }));
    expect(response.status).toBe(413);
    expect(generated).toHaveLength(0);
  });

  it("generates, saves and counts a new course", async () => {
    const { deps, store, generated } = setup();
    const response = await call(deps);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ ok: true, packId: "pack-1", cached: false });
    expect(response.body).not.toHaveProperty("meta");
    expect(response.meta).toEqual(meta);
    expect(store.events.map((event) => event.ownerId)).toEqual([STUDENT]);
    expect(store.packs.size).toBe(1);
    expect(generated[0]).toMatchObject({ audience: { age: 14, level: "3e" } });
  });

  it("gives back a course already transformed without calling Claude and without counting it", async () => {
    const { deps, store, generated } = setup();
    await call(deps);
    const again = await call(deps);
    expect(again.body).toMatchObject({ ok: true, cached: true });
    expect(generated).toHaveLength(1);
    expect(store.events).toHaveLength(1);
  });

  it("refuses the eleventh generation of the hour for one student", async () => {
    const { deps, generated, store } = setup(fakeStore({ generationsLastHour: 10 }));
    const response = await call(deps);
    expect(response.status).toBe(429);
    expect(response.body).toMatchObject({ code: "rate_limited", message: expect.stringContaining("cette heure") });
    expect(generated).toHaveLength(0);
    expect(store.events).toHaveLength(0);
  });

  it("accepts the tenth generation of the hour, its own reservation included", async () => {
    const { deps } = setup(fakeStore({ generationsLastHour: 9 }));
    expect((await call(deps)).status).toBe(200);
  });

  it("gives a new pack when the student's level changed, the old one was written for another class", async () => {
    const { deps, store, generated } = setup();
    await call(deps);
    store.profile.level = "4e";
    expect((await call(deps)).body).toMatchObject({ ok: true, cached: false });
    expect(generated).toHaveLength(2);
  });

  it("cancels the reservation when the counting fails, the student keeps the quota", async () => {
    const store = fakeStore();
    store.countGenerations = async () => {
      throw new Error("base indisponible");
    };
    const { deps } = setup(store);
    await expect(call(deps)).rejects.toThrow("base indisponible");
    expect(store.events).toHaveLength(0);
  });

  it("still gives the paid pack to the student when archiving it fails", async () => {
    const store = fakeStore();
    store.savePack = async () => {
      throw new Error("base indisponible");
    };
    const { deps } = setup(store);
    const response = await call(deps);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ ok: true, packId: null, cached: false });
  });

  it("refuses every generation once the application reached 150 in the day", async () => {
    const { deps, generated } = setup(fakeStore({ generationsLastDay: 150 }));
    const response = await call(deps);
    expect(response.status).toBe(429);
    expect(response.body).toMatchObject({ code: "rate_limited", message: expect.stringContaining("du jour") });
    expect(generated).toHaveLength(0);
  });

  it("saves nothing when Claude only produced invalid packs, the generation still counts", async () => {
    const failed: GenerationResult = { ok: false, reason: "invalid_output", meta: { ...meta, attempts: 2 } };
    const { deps, store } = setup(fakeStore(), failed);
    const response = await call(deps);
    expect(response.status).toBe(502);
    expect(store.packs.size).toBe(0);
    expect(store.events).toHaveLength(1);
  });
  it("refuses a photo of a person with a fixed message that describes nothing, and saves nothing (D-027)", async () => {
    const failed: GenerationResult = { ok: false, reason: "person", meta };
    const { deps, store } = setup(fakeStore(), failed);
    const response = await call(deps);
    expect(response.status).toBe(422);
    expect(response.body).toEqual({
      ok: false,
      code: "person_photo",
      message: "Flamel ne transforme pas les photos de personnes. Photographie ton cours.",
    });
    expect(store.packs.size).toBe(0);
    expect(store.events).toHaveLength(1);
  });

  it("never serves a pack saved before D-027 for the same photo, it was made without the person check", async () => {
    const bytes = new Uint8Array(await pdfFile().arrayBuffer());
    const pagesDigest = createHash("sha256").update(createHash("sha256").update(bytes).digest()).digest("hex");
    const before = createHash("sha256").update(JSON.stringify([COURSE_PACK_SCHEMA_VERSION, 14, "3e", pagesDigest])).digest("hex");
    const { deps, store, generated } = setup();
    store.packs.set(`${STUDENT}:${before}`, pythagorasPack);
    expect((await call(deps)).body).toMatchObject({ ok: true, cached: false });
    expect(generated).toHaveLength(1);
  });

  it("gives an object pack to the student with its source, the screen asks before the adventure (D-027)", async () => {
    const objectPack = { ...pythagorasPack, source: { kind: "object" as const, objectName: "un cookie" } };
    const { deps } = setup(fakeStore(), { ok: true, pack: objectPack, meta });
    const response = await call(deps);
    expect(response.body).toMatchObject({ ok: true, pack: { source: { kind: "object", objectName: "un cookie" } } });
  });
});
