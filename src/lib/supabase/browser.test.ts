import { describe, expect, it } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BrowserSessionError, createBrowserCourseServices } from "./browser";
import { shrinkPhotos } from "../upload/shrink-photo";

type Row = { id: string; pseudonym: string; age: number; level: string };
type DbError = { code: string; message: string } | null;

function fakeSupabase(options: { signInFails?: boolean; insertError?: DbError } = {}) {
  let session: { access_token: string; user: { id: string } } | null = null;
  let users = 0;
  const rows = new Map<string, Row>();
  const calls: string[] = [];

  const auth = {
    getSession: async () => ({ data: { session } }),
    signInAnonymously: async () => {
      calls.push("signIn");
      if (options.signInFails) return { data: { session: null }, error: { message: "refusé" } };
      users += 1;
      session = { access_token: `jeton-${users}`, user: { id: `eleve-${users}` } };
      return { data: { session }, error: null };
    },
    signOut: async () => {
      calls.push("signOut");
      session = null;
      return { error: null };
    },
  };

  const from = () => {
    let patch: Partial<Row> = {};
    let mode: "update" | "select" = "select";
    const query = {
      update(values: Partial<Row>) {
        mode = "update";
        patch = values;
        return query;
      },
      select() {
        return query;
      },
      eq(_column: string, id: string) {
        const row = rows.get(id);
        if (mode === "update") {
          if (row) rows.set(id, { ...row, ...patch });
          return { select: async () => ({ data: row ? [{ id }] : [], error: null }) };
        }
        return { maybeSingle: async () => ({ data: row ?? null, error: null }) };
      },
      async insert(row: Row) {
        calls.push("insert");
        if (options.insertError) return { error: options.insertError };
        rows.set(row.id, row);
        return { error: null };
      },
    };
    return query;
  };

  return { client: { auth, from } as unknown as SupabaseClient, rows, calls };
}

const profile = { pseudonym: " Lina ", age: 8, level: "CE2" };

describe("createBrowserCourseServices", () => {
  it("opens an anonymous session once and reuses it", async () => {
    const fake = fakeSupabase();
    const services = createBrowserCourseServices(fake.client);
    await services.ensureSession();
    await services.ensureSession();
    expect(fake.calls.filter((call) => call === "signIn")).toHaveLength(1);
    expect(await services.getAccessToken()).toBe("jeton-1");
  });

  it("starts over with a new student when asked to reconnect", async () => {
    const fake = fakeSupabase();
    const services = createBrowserCourseServices(fake.client);
    await services.ensureSession();
    await services.ensureSession(true);
    expect(fake.calls).toEqual(["signIn", "signOut", "signIn"]);
    expect(await services.getAccessToken()).toBe("jeton-2");
  });

  it("gives no token before any session", async () => {
    const services = createBrowserCourseServices(fakeSupabase().client);
    expect(await services.getAccessToken()).toBeNull();
  });

  it("explains in French when the anonymous sign-in is refused", async () => {
    const services = createBrowserCourseServices(fakeSupabase({ signInFails: true }).client);
    await expect(services.ensureSession()).rejects.toThrow(BrowserSessionError);
    await expect(services.ensureSession()).rejects.toThrow("Connexion impossible");
  });

  it("creates the character on first save, trimmed, then updates it", async () => {
    const fake = fakeSupabase();
    const services = createBrowserCourseServices(fake.client);
    await services.saveProfile(profile);
    expect(fake.rows.get("eleve-1")).toEqual({ id: "eleve-1", pseudonym: "Lina", age: 8, level: "CE2" });

    await services.saveProfile({ ...profile, level: "CM1" });
    expect(fake.calls.filter((call) => call === "insert")).toHaveLength(1);
    expect(await services.loadProfile()).toMatchObject({ pseudonym: "Lina", age: 8, level: "CM1" });
  });

  it("reads no character for a student who has none", async () => {
    const fake = fakeSupabase();
    const services = createBrowserCourseServices(fake.client);
    await services.ensureSession();
    expect(await services.loadProfile()).toBeNull();
  });

  it("turns a rejected value into a message the student can act on", async () => {
    const services = createBrowserCourseServices(fakeSupabase({ insertError: { code: "23514", message: "check" } }).client);
    await expect(services.saveProfile({ ...profile, pseudonym: "L" })).rejects.toThrow("2 à 24 caractères");
  });

  it("hands over the photo shrinker of src/lib/upload", () => {
    expect(createBrowserCourseServices(fakeSupabase().client).shrinkPhotos).toBe(shrinkPhotos);
  });
});
