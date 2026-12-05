import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { parseCoursePack } from "../contracts/course-pack";
import type { AdventureProgressStore } from "./handle-adventure-progress";

const writeResultSchema = z.union([
  z.object({ ok: z.literal(true), checkpoint: z.unknown(), cloudRevision: z.number().int().min(1), profileXp: z.number().int().min(0) }),
  z.object({ ok: z.literal(false), code: z.enum(["conflict", "forbidden", "invalid_progress"]) }),
]);

export function createAdventureProgressStore(client: SupabaseClient): AdventureProgressStore {
  return {
    async findPack(ownerId, packId) {
      const { data, error } = await client.from("course_packs").select("content").eq("id", packId).eq("owner_id", ownerId).maybeSingle();
      if (error) throw new Error("Course lookup failed");
      if (!data) return null;
      const parsed = parseCoursePack(data.content);
      return parsed.ok ? parsed.pack : null;
    },
    async profileXp(ownerId) {
      const { data, error } = await client.from("profiles").select("xp").eq("id", ownerId).maybeSingle();
      if (error) throw new Error("Profile lookup failed");
      return data ? z.number().int().min(0).parse(data.xp) : null;
    },
    async read(ownerId, id) {
      let query = client.from("adventures").select("checkpoint, revision").eq("profile_id", ownerId).not("checkpoint", "is", null);
      if (id) query = query.eq("id", id);
      const { data, error } = await query.order("updated_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw new Error("Adventure lookup failed");
      return data ? { checkpoint: data.checkpoint as unknown, revision: z.number().int().min(0).parse(data.revision) } : null;
    },
    async save(ownerId, checkpoint, expectedRevision) {
      const { data, error } = await client.rpc("save_adventure_progress", {
        p_profile_id: ownerId, p_adventure_id: checkpoint.id, p_pack_id: checkpoint.packId,
        p_world: checkpoint.worldId, p_checkpoint: checkpoint,
        p_expected_revision: expectedRevision, p_earned_xp: checkpoint.xp,
      });
      if (error) throw new Error("Adventure write failed");
      return writeResultSchema.parse(data);
    },
  };
}
