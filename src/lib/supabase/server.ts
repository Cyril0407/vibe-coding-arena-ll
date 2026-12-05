import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { parseCoursePack, type CoursePack } from "../contracts/course-pack";
import type { GenerationStore } from "../ai/handle-generate";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Variable d'environnement manquante : ${name}`);
  return value;
}

/**
 * Client serveur à clé secrète, il passe outre les règles d'accès de la base.
 * Chaque requête qui l'emploie filtre donc elle-même sur l'élève vérifié.
 * Jamais importé par un composant du navigateur, `server-only` fait échouer le build sinon.
 */
export function createServerClient(): SupabaseClient {
  return createClient(requireEnv("NEXT_PUBLIC_SUPABASE_URL"), requireEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

/** L'identifiant de l'élève, vérifié auprès du serveur d'authentification, jamais lu tel quel dans le jeton. */
export async function verifyStudent(client: SupabaseClient, accessToken: string): Promise<string | null> {
  const { data, error } = await client.auth.getUser(accessToken);
  if (error || !data.user) return null;
  return data.user.id;
}

function orThrow<T>(result: { data: T; error: { message: string } | null }, action: string): T {
  if (result.error) throw new Error(`Base, ${action} : ${result.error.message}`);
  return result.data;
}

export function createGenerationStore(client: SupabaseClient): GenerationStore {
  return {
    async findProfile(studentId) {
      const row = orThrow(
        await client.from("profiles").select("id, age, level").eq("id", studentId).maybeSingle(),
        "lecture du profil",
      );
      return row ? { id: row.id as string, age: row.age as number, level: row.level as string } : null;
    },

    async findPack(studentId, fingerprint) {
      const row = orThrow(
        await client
          .from("course_packs")
          .select("id, content")
          .eq("owner_id", studentId)
          .eq("fingerprint", fingerprint)
          .maybeSingle(),
        "lecture du registre",
      );
      if (!row) return null;
      const parsed = parseCoursePack(row.content);
      return parsed.ok ? { id: row.id as string, pack: parsed.pack } : null;
    },

    async countGenerations(studentId, since) {
      let query = client
        .from("generation_events")
        .select("id", { count: "exact", head: true })
        .gte("created_at", since.toISOString());
      if (studentId) query = query.eq("profile_id", studentId);
      const { count, error } = await query;
      if (error) throw new Error(`Base, comptage des générations : ${error.message}`);
      return count ?? 0;
    },

    async recordGeneration(studentId) {
      const row = orThrow(
        await client.from("generation_events").insert({ profile_id: studentId }).select("id").single(),
        "compteur de générations",
      );
      if (!row) throw new Error("Base, compteur de générations : aucune ligne rendue");
      return String(row.id);
    },

    async cancelGeneration(generationId) {
      orThrow(await client.from("generation_events").delete().eq("id", generationId), "annulation d'une génération");
    },

    /** Un double envoi simultané garde le premier pack rangé, le second relit celui-ci au lieu de l'écraser. */
    async savePack(studentId, fingerprint, pack: CoursePack) {
      const inserted = orThrow(
        await client
          .from("course_packs")
          .upsert(
            { owner_id: studentId, fingerprint, schema_version: pack.schemaVersion, title: pack.title, content: pack },
            { onConflict: "owner_id,fingerprint", ignoreDuplicates: true },
          )
          .select("id")
          .maybeSingle(),
        "archivage du pack",
      );
      if (inserted) return String(inserted.id);
      const existing = orThrow(
        await client.from("course_packs").select("id").eq("owner_id", studentId).eq("fingerprint", fingerprint).maybeSingle(),
        "relecture du pack",
      );
      if (!existing) throw new Error("Base, archivage du pack : aucune ligne rendue");
      return String(existing.id);
    },
  };
}
