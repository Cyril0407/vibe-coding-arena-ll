import { z } from "zod";
import { parseAdventureSave, type AdventureSave } from "../../lib/contracts/adventure-progress";

export type AdventureCloudResult =
  | { ok: true; save: AdventureSave | null; cloudRevision: number; profileXp: number }
  | { ok: false; code: string; message: string };

export type AdventureSavedListener = (snapshot: AdventureSave, cloudRevision: number, profileXp: number) => void;

export interface AdventureCloudDependencies {
  getAccessToken(): Promise<string | null>;
  fetch?: typeof globalThis.fetch;
  /** The exact acknowledged snapshot; updating its local cache must not enqueue it again. */
  onSaved?: AdventureSavedListener;
}

type StatusListener = (message: string) => void;
interface PendingSave { save: AdventureSave; onStatus?: StatusListener }
interface SaveAttempt extends PendingSave { expectedRevision: number }

const DEBOUNCE_MS = 400;
const RETRY_DELAY_MS = 600;
const MAX_ATTEMPTS = 3;
const failure = (code: string, message: string): AdventureCloudResult => ({ ok: false, code, message });
const invalidResponse = () => failure("invalid_response", "La sauvegarde reçue est invalide. Ta progression reste conservée dans ce navigateur.");
const networkFailure = () => failure("network_error", "La synchronisation est momentanément indisponible. Ta progression reste conservée dans ce navigateur.");
const uuid = z.string().uuid();
const nonnegativeInteger = (value: unknown): value is number => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
const keyOf = (save: AdventureSave) => `${save.ownerId}:${save.id}`;
const fingerprint = (save: AdventureSave) => JSON.stringify({ ...save, cloudRevision: undefined });

/** Responses are untrusted even when they came from our own API. */
export function parseAdventureCloudResult(value: unknown): AdventureCloudResult {
  if (typeof value !== "object" || value === null || !("ok" in value)) return invalidResponse();
  if (value.ok === false && "code" in value && typeof value.code === "string" && "message" in value && typeof value.message === "string") {
    return { ok: false, code: value.code, message: value.message };
  }
  if (value.ok !== true || !("save" in value) || !("cloudRevision" in value) || !nonnegativeInteger(value.cloudRevision) || !("profileXp" in value) || !nonnegativeInteger(value.profileXp)) return invalidResponse();
  const save = value.save === null ? null : parseAdventureSave(value.save);
  if (value.save !== null && save === null) return invalidResponse();
  return { ok: true, save, cloudRevision: value.cloudRevision, profileXp: value.profileXp };
}

/** A single writer retains an uncertain request until its identical retry is acknowledged. */
export function createAdventureCloudClient(deps: AdventureCloudDependencies) {
  const pending = new Map<string, PendingSave>();
  const uncertain = new Map<string, SaveAttempt>();
  const deferred = new Set<string>();
  const blocked = new Set<string>();
  // GET never advances this map: only an acknowledgement of this writer may advance its CAS base.
  const acknowledged = new Map<string, number>();
  const acknowledgedSnapshots = new Map<string, string>();
  const savedListeners = new Set<AdventureSavedListener>();
  let debounce: ReturnType<typeof setTimeout> | null = null;
  let running: Promise<void> | null = null;
  let disposed = false;

  function status(listener: StatusListener | undefined, message: string) {
    if (!disposed) listener?.(message);
  }

  async function request(url: string, init?: RequestInit): Promise<{ result: AdventureCloudResult; retryable: boolean }> {
    try {
      const token = await deps.getAccessToken();
      if (!token) return { result: failure("not_signed_in", "Reconnecte ton personnage pour synchroniser ta progression."), retryable: false };
      const response = await (deps.fetch ?? globalThis.fetch)(url, {
        ...init,
        headers: { ...init?.headers, Authorization: `Bearer ${token}` },
      });
      const raw: unknown = await response.json().catch(() => null);
      const result = parseAdventureCloudResult(raw);
      return {
        result: !response.ok && result.ok ? invalidResponse() : result,
        retryable: response.status >= 500 || response.status === 408 || response.status === 429,
      };
    } catch {
      return { result: networkFailure(), retryable: true };
    }
  }

  async function send(attempt: SaveAttempt): Promise<{ result: AdventureCloudResult; retryable: boolean }> {
    const body = JSON.stringify({ save: attempt.save, expectedRevision: attempt.expectedRevision });
    let response: Awaited<ReturnType<typeof request>> = { result: networkFailure(), retryable: true };
    for (let count = 0; count < MAX_ATTEMPTS; count += 1) {
      response = await request("/api/adventures", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      if (!response.retryable || response.result.ok || count === MAX_ATTEMPTS - 1 || disposed) break;
      await new Promise<void>((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
    if (response.result.ok) {
      const { save, cloudRevision } = response.result;
      if (!save || save.id !== attempt.save.id || save.ownerId !== attempt.save.ownerId || save.packId !== attempt.save.packId || cloudRevision <= attempt.expectedRevision) {
        return { result: invalidResponse(), retryable: false };
      }
    }
    return response;
  }

  async function drain() {
    while (!disposed) {
      const held = [...uncertain.entries()].find(([key]) => !deferred.has(key) && !blocked.has(key));
      const next = held ?? [...pending.entries()].find(([key]) => !uncertain.has(key) && !blocked.has(key));
      if (!next) return;
      const [key, queued] = next;
      const attempt: SaveAttempt = held ? held[1] : {
        ...queued,
        expectedRevision: acknowledged.get(key) ?? queued.save.cloudRevision ?? 0,
      };
      if (!held) pending.delete(key);
      if (acknowledgedSnapshots.get(key) === fingerprint(attempt.save)) continue;
      const response = await send(attempt);
      if (response.result.ok) {
        uncertain.delete(key);
        deferred.delete(key);
        acknowledged.set(key, response.result.cloudRevision);
        acknowledgedSnapshots.set(key, fingerprint(attempt.save));
        deps.onSaved?.(attempt.save, response.result.cloudRevision, response.result.profileXp);
        for (const listener of [...savedListeners]) listener(attempt.save, response.result.cloudRevision, response.result.profileXp);
      } else {
        // Sans base de sauvegarde en ligne, la partie reste sur l'appareil : inutile d'inquiéter l'élève.
        if (response.result.code !== "save_unavailable") status(attempt.onStatus, response.result.message);
        if (response.retryable) {
          uncertain.set(key, attempt);
          deferred.add(key);
        } else {
          // A stale or forbidden writer cannot replace another tab's adventure.
          blocked.add(key);
          uncertain.delete(key);
          pending.delete(key);
        }
      }
    }
  }

  function start(): Promise<void> {
    if (!running) running = drain().finally(() => { running = null; });
    return running;
  }

  return {
    subscribeSaved(listener: AdventureSavedListener): () => void {
      if (!disposed) savedListeners.add(listener);
      return () => { savedListeners.delete(listener); };
    },

    async load(id?: string): Promise<AdventureCloudResult> {
      if (id !== undefined && !uuid.safeParse(id).success) return failure("invalid_adventure", "Cette aventure ne peut pas être retrouvée.");
      const { result } = await request(id ? `/api/adventures?id=${encodeURIComponent(id)}` : "/api/adventures");
      if (result.ok && id && result.save && result.save.id !== id) return invalidResponse();
      return result;
    },

    enqueue(value: AdventureSave, onStatus?: StatusListener): void {
      if (disposed) return;
      const save = parseAdventureSave(value);
      if (!save || !save.ownerId || !save.packId || save.packId === "demo-pythagoras" || !save.encounters) return;
      const key = keyOf(save);
      if (blocked.has(key)) return;
      if (acknowledgedSnapshots.get(key) === fingerprint(save)) return;
      // Parse strips incidental data; clone freezes this request against later UI mutations.
      pending.set(key, { save: structuredClone(save), onStatus });
      deferred.delete(key);
      if (debounce !== null) clearTimeout(debounce);
      debounce = setTimeout(() => { debounce = null; void start(); }, DEBOUNCE_MS);
    },

    async flush(): Promise<void> {
      if (disposed) return;
      if (debounce !== null) clearTimeout(debounce);
      debounce = null;
      deferred.clear();
      await start();
    },

    /** The request already sent may finish; no subsequent request is started after disposal. */
    dispose(): void {
      disposed = true;
      if (debounce !== null) clearTimeout(debounce);
      debounce = null;
      pending.clear();
      uncertain.clear();
      savedListeners.clear();
    },
  };
}
