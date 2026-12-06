import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pythagorasPack } from "../../lib/contracts/course-pack.example";
import type { AdventureSave } from "./adventure-save";
import { createAdventureCloudClient, parseAdventureCloudResult } from "./adventure-cloud-client";

const adventureId = "1b21c679-388f-44fb-aa8b-14a07c3f341b";
const otherAdventureId = "2e4d07b9-7ef7-4e29-b023-57f01d22af03";
const ownerId = "42988e74-c782-4b79-9c4a-9c75412532c0";
const packId = "6ed1605d-4c3b-41fd-b599-7f6af499c4e6";

function checkpoint(): AdventureSave {
  return {
    version: 1, id: adventureId, packId, ownerId,
    pack: structuredClone(pythagorasPack), worldId: "hantee", screen: "village",
    notionIndex: 0, review: false, completed: 0, xp: 0, learned: [], battle: null,
    answers: [], encounters: [], revision: 1, savedAt: "2026-12-05T22:00:00.000Z",
  };
}

function response(save: AdventureSave | null, cloudRevision = 1): Response {
  return Response.json({ ok: true, save, cloudRevision, profileXp: 120 });
}

function submitted(init: RequestInit | undefined): { save: AdventureSave; expectedRevision: number } {
  return JSON.parse(String(init?.body)) as { save: AdventureSave; expectedRevision: number };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((settle) => { resolve = settle; });
  return { promise, resolve };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("cloud adventure writer", () => {
  it("notifies saved subscribers until they unsubscribe and leaves success messages to the caller", async () => {
    const fetcher = vi.fn<typeof fetch>(async (_url, init) => {
      const upload = submitted(init);
      return response(upload.save, upload.expectedRevision + 1);
    });
    const onSaved = vi.fn();
    const subscriber = vi.fn();
    const onStatus = vi.fn();
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher, onSaved });
    const unsubscribe = client.subscribeSaved(subscriber);
    client.enqueue(checkpoint(), onStatus);
    await client.flush();
    expect(onSaved).toHaveBeenCalledWith(checkpoint(), 1, 120);
    expect(subscriber).toHaveBeenCalledWith(checkpoint(), 1, 120);
    expect(onStatus).not.toHaveBeenCalled();
    unsubscribe();
    client.enqueue({ ...checkpoint(), revision: 2 }, onStatus);
    await client.flush();
    expect(onSaved).toHaveBeenCalledTimes(2);
    expect(subscriber).toHaveBeenCalledTimes(1);
    expect(onStatus).not.toHaveBeenCalled();
    client.dispose();
  });

  it("debounces rapid changes and sends their latest immutable snapshot", async () => {
    const fetcher = vi.fn<typeof fetch>(async (_url, init) => response(submitted(init).save));
    const onSaved = vi.fn();
    const client = createAdventureCloudClient({ getAccessToken: async () => "student-token", fetch: fetcher, onSaved });
    const first = checkpoint();
    client.enqueue(first);
    await vi.advanceTimersByTimeAsync(200);
    const latest = { ...first, revision: 2, learned: [first.pack.notions[0].id] };
    client.enqueue(latest);
    latest.learned.push(first.pack.notions[1].id);
    await vi.advanceTimersByTimeAsync(399);
    expect(fetcher).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await client.flush();
    expect(fetcher).toHaveBeenCalledTimes(1);
    const upload = submitted(fetcher.mock.calls[0][1]);
    expect(upload.expectedRevision).toBe(0);
    expect(upload.save.revision).toBe(2);
    expect(upload.save.learned).toEqual([first.pack.notions[0].id]);
    expect(onSaved).toHaveBeenCalledWith(upload.save, 1, 120);
    client.dispose();
  });

  it("serializes requests and coalesces changes while the previous save is in flight", async () => {
    const firstResponse = deferred<Response>();
    const fetcher = vi.fn<typeof fetch>()
      .mockImplementationOnce(async () => firstResponse.promise)
      .mockImplementation(async (_url, init) => response(submitted(init).save, 2));
    const onSaved = vi.fn();
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher, onSaved });
    const first = checkpoint();
    client.enqueue(first);
    const finishing = client.flush();
    await vi.advanceTimersByTimeAsync(0);
    client.enqueue({ ...first, revision: 2, screen: "map" });
    client.enqueue({ ...first, revision: 3, worldId: "pirate" });
    await vi.advanceTimersByTimeAsync(500);
    expect(fetcher).toHaveBeenCalledTimes(1);
    firstResponse.resolve(response(first));
    await finishing;
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(submitted(fetcher.mock.calls[1][1])).toMatchObject({ expectedRevision: 1, save: { revision: 3, worldId: "pirate" } });
    expect(onSaved).toHaveBeenNthCalledWith(1, first, 1, 120);
    expect(onSaved).toHaveBeenNthCalledWith(2, expect.objectContaining({ revision: 3 }), 2, 120);
    client.dispose();
  });

  it("retries a lost response with the identical snapshot and expected revision", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockRejectedValueOnce(new Error("response lost after commit"))
      .mockImplementation(async (_url, init) => response(submitted(init).save, 5));
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher });
    client.enqueue({ ...checkpoint(), cloudRevision: 4 });
    const finishing = client.flush();
    await vi.advanceTimersByTimeAsync(600);
    await finishing;
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[0][1]?.body).toBe(fetcher.mock.calls[1][1]?.body);
    expect(submitted(fetcher.mock.calls[1][1]).expectedRevision).toBe(4);
    client.dispose();
  });

  it("stays silent while the online save is not set up, the device keeps the adventure", async () => {
    const fetcher = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({ ok: false, code: "save_unavailable", message: "La sauvegarde en ligne est indisponible." }, { status: 503 }));
    const onStatus = vi.fn();
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher });
    client.enqueue(checkpoint(), onStatus);
    const finishing = client.flush();
    await vi.advanceTimersByTimeAsync(1200);
    await finishing;
    expect(onStatus).not.toHaveBeenCalled();
    client.dispose();
  });

  it("retains an uncertain save after bounded retries before submitting newer progress", async () => {
    const fetcher = vi.fn<typeof fetch>().mockRejectedValue(new Error("offline"));
    const onStatus = vi.fn();
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher });
    const first = checkpoint();
    client.enqueue(first, onStatus);
    const finishing = client.flush();
    await vi.advanceTimersByTimeAsync(1200);
    await finishing;
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(onStatus).toHaveBeenCalledWith(expect.stringContaining("conservée dans ce navigateur"));
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetcher).toHaveBeenCalledTimes(3);
    fetcher.mockImplementation(async (_url, init) => {
      const upload = submitted(init);
      return response(upload.save, upload.expectedRevision + 1);
    });
    client.enqueue({ ...first, revision: 2 });
    await client.flush();
    expect(fetcher).toHaveBeenCalledTimes(5);
    expect(fetcher.mock.calls[3][1]?.body).toBe(fetcher.mock.calls[0][1]?.body);
    expect(submitted(fetcher.mock.calls[4][1])).toMatchObject({ expectedRevision: 1, save: { revision: 2 } });
    client.dispose();
  });

  it.each([401, 403, 409])("stops a run after HTTP %s without blocking a new adventure", async (httpStatus) => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ ok: false, code: "save_conflict", message: "Une autre session a progressé. Recharge l’aventure." }, { status: httpStatus }))
      .mockImplementation(async (_url, init) => response(submitted(init).save));
    const onStatus = vi.fn();
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher });
    client.enqueue(checkpoint(), onStatus);
    await client.flush();
    expect(onStatus).toHaveBeenCalledWith("Une autre session a progressé. Recharge l’aventure.");
    client.enqueue({ ...checkpoint(), revision: 2 });
    await client.flush();
    expect(fetcher).toHaveBeenCalledTimes(1);
    client.enqueue({ ...checkpoint(), id: otherAdventureId });
    await client.flush();
    expect(fetcher).toHaveBeenCalledTimes(2);
    client.dispose();
  });

  it("does not send offline demos, unarchived packs, or legacy checkpoints", async () => {
    const fetcher = vi.fn<typeof fetch>();
    const getAccessToken = vi.fn(async () => "token");
    const client = createAdventureCloudClient({ getAccessToken, fetch: fetcher });
    client.enqueue({ ...checkpoint(), packId: "demo-pythagoras", ownerId: null });
    client.enqueue({ ...checkpoint(), packId: null });
    client.enqueue({ ...checkpoint(), ownerId: null });
    const legacy = checkpoint();
    delete legacy.encounters;
    client.enqueue(legacy);
    await client.flush();
    expect(fetcher).not.toHaveBeenCalled();
    expect(getAccessToken).not.toHaveBeenCalled();
    client.dispose();
  });

  it("rejects malformed or mismatched acknowledgements without calling onSaved", async () => {
    const onSaved = vi.fn();
    const onStatus = vi.fn();
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ ...checkpoint(), id: otherAdventureId }));
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher, onSaved });
    client.enqueue(checkpoint(), onStatus);
    await client.flush();
    expect(onSaved).not.toHaveBeenCalled();
    expect(onStatus).toHaveBeenCalledWith(expect.stringContaining("invalide"));
    expect(parseAdventureCloudResult({ ok: true, save: {}, cloudRevision: 1, profileXp: 0 })).toMatchObject({ ok: false, code: "invalid_response" });
    expect(parseAdventureCloudResult({ ok: true, save: null, cloudRevision: -1, profileXp: 0 })).toMatchObject({ ok: false, code: "invalid_response" });
    client.dispose();
  });

  it("does not resend an already acknowledged checkpoint when its cache gains cloudRevision", async () => {
    const fetcher = vi.fn<typeof fetch>(async (_url, init) => response(submitted(init).save));
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher });
    client.enqueue(checkpoint());
    await client.flush();
    client.enqueue({ ...checkpoint(), cloudRevision: 1 });
    await client.flush();
    expect(fetcher).toHaveBeenCalledTimes(1);
    client.dispose();
  });

  it("lets an in-flight save finish after disposal without starting pending requests", async () => {
    const firstResponse = deferred<Response>();
    const onSaved = vi.fn();
    const fetcher = vi.fn<typeof fetch>(async () => firstResponse.promise);
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher, onSaved });
    client.enqueue(checkpoint());
    const finishing = client.flush();
    await vi.advanceTimersByTimeAsync(0);
    client.enqueue({ ...checkpoint(), revision: 2 });
    client.dispose();
    firstResponse.resolve(response(checkpoint()));
    await finishing;
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(onSaved).toHaveBeenCalledTimes(1);
  });
});

describe("cloud adventure reader", () => {
  it("loads a validated adventure with the session bearer token", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response({ ...checkpoint(), cloudRevision: 7 }, 7));
    const client = createAdventureCloudClient({ getAccessToken: async () => "student-token", fetch: fetcher });
    expect(await client.load(adventureId)).toMatchObject({ ok: true, save: { id: adventureId }, cloudRevision: 7 });
    expect(fetcher).toHaveBeenCalledWith(`/api/adventures?id=${adventureId}`, expect.objectContaining({ headers: { Authorization: "Bearer student-token" } }));
    client.dispose();
  });

  it("does not silently adopt a GET revision when an older local checkpoint is enqueued", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(response({ ...checkpoint(), cloudRevision: 9 }, 9))
      .mockImplementation(async (_url, init) => response(submitted(init).save, 3));
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher });
    await client.load();
    client.enqueue({ ...checkpoint(), cloudRevision: 2 });
    await client.flush();
    expect(submitted(fetcher.mock.calls[1][1]).expectedRevision).toBe(2);
    client.dispose();
  });

  it("handles an empty account and missing session without breaking local play", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(response(null, 0));
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher });
    expect(await client.load()).toMatchObject({ ok: true, save: null, cloudRevision: 0 });
    const signedOut = createAdventureCloudClient({ getAccessToken: async () => null, fetch: fetcher });
    expect(await signedOut.load()).toMatchObject({ ok: false, code: "not_signed_in" });
    expect(fetcher).toHaveBeenCalledTimes(1);
    client.dispose();
    signedOut.dispose();
  });

  it("rejects malformed JSON and another adventure's response", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response("unavailable", { status: 503 }))
      .mockResolvedValueOnce(response({ ...checkpoint(), id: otherAdventureId }));
    const client = createAdventureCloudClient({ getAccessToken: async () => "token", fetch: fetcher });
    expect(await client.load()).toMatchObject({ ok: false, code: "invalid_response" });
    expect(await client.load(adventureId)).toMatchObject({ ok: false, code: "invalid_response" });
    client.dispose();
  });
});
