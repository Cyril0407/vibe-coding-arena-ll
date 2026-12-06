import { createClient, type RealtimeChannel, type SupabaseClient } from "@supabase/supabase-js";
import { shrinkPhotos } from "../upload/shrink-photo";

/** Le personnage de l'élève, tel que la table profiles le range. */
export interface BrowserProfile {
  pseudonym: string;
  age: number;
  level: string;
}

/**
 * Le « badge » de l'élève dans le navigateur : une session anonyme Supabase, son jeton pour la route
 * POST /api/course-packs, et son personnage. Répond à l'interface BrowserCourseServices de l'écran (issue #23).
 */
export interface BrowserCourseServices {
  /** Ouvre une session anonyme si aucune n'existe. forceReconnect repart d'un nouvel élève. */
  ensureSession(forceReconnect?: boolean): Promise<void>;
  /** Crée ou met à jour le personnage de l'élève connecté. */
  saveProfile(profile: BrowserProfile): Promise<void>;
  /** Relit le personnage de l'élève connecté, null s'il n'en a pas encore. */
  loadProfile(): Promise<BrowserProfile | null>;
  /** Le jeton à présenter à la route, renouvelé au besoin, null sans session. */
  getAccessToken(): Promise<string | null>;
  /** Réduit les photos avant l'envoi, voir src/lib/upload/shrink-photo.ts. */
  shrinkPhotos(files: File[]): Promise<File[]>;
}

/** Erreur dont le message est prêt à afficher à l'élève. */
export class BrowserSessionError extends Error {}

const CHECK_VIOLATION = "23514";

let sharedClient: SupabaseClient | null = null;

/** Un seul client par onglet. Seules la clé publique et l'adresse du projet vont dans le navigateur. */
function browserClient(): SupabaseClient {
  if (sharedClient) return sharedClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new BrowserSessionError("Le service de cours n'est pas configuré. Joue avec le cours de démonstration.");
  sharedClient = createClient(url, key, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "flamel.auth" },
  });
  return sharedClient;
}

/**
 * Canal éphémère du relais de photos (src/lib/relay/photo-relay.ts) : diffusion seule, rien n'est écrit en base.
 * withAck attend que le serveur Realtime ait reçu chaque message avant d'envoyer le suivant.
 */
/** Le relais n'existe que si le projet Supabase est configuré. */
export function relayAvailable(): boolean {
  return !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
}

export function openRelayChannel(name: string, withAck = false): RealtimeChannel {
  return browserClient().channel(name, { config: { broadcast: { self: false, ack: withAck } } });
}

export function closeRelayChannel(channel: RealtimeChannel): void {
  void browserClient().removeChannel(channel);
}

export function createBrowserCourseServices(client?: SupabaseClient): BrowserCourseServices {
  const supabase = () => client ?? browserClient();

  async function currentUserId(): Promise<string | null> {
    const { data } = await supabase().auth.getSession();
    return data.session?.user.id ?? null;
  }

  async function ensureSession(forceReconnect = false): Promise<void> {
    if (forceReconnect) await supabase().auth.signOut({ scope: "local" });
    else if (await currentUserId()) return;
    const { data, error } = await supabase().auth.signInAnonymously();
    if (error || !data.session) {
      throw new BrowserSessionError("Connexion impossible pour le moment. Vérifie le réseau et réessaie.");
    }
  }

  return {
    ensureSession,

    async saveProfile(profile) {
      await ensureSession();
      const id = await currentUserId();
      if (!id) throw new BrowserSessionError("Session expirée. Recharge la page.");
      const fields = { pseudonym: profile.pseudonym.trim(), age: profile.age, level: profile.level.trim() };

      // Mise à jour d'abord : l'élève ne peut modifier que ces trois colonnes de sa propre ligne.
      const updated = await supabase().from("profiles").update(fields).eq("id", id).select("id");
      let error = updated.error;
      if (!error && (updated.data ?? []).length === 0) {
        error = (await supabase().from("profiles").insert({ id, ...fields })).error;
      }
      if (error?.code === CHECK_VIOLATION) {
        throw new BrowserSessionError("Ton pseudonyme doit faire 2 à 24 caractères, ton âge entre 6 et 99 ans, et ton niveau est obligatoire.");
      }
      if (error) throw new BrowserSessionError("Ton personnage n'a pas pu être enregistré. Réessaie.");
    },

    async loadProfile() {
      const id = await currentUserId();
      if (!id) return null;
      const { data, error } = await supabase().from("profiles").select("pseudonym, age, level").eq("id", id).maybeSingle();
      if (error) throw new BrowserSessionError("Ton personnage n'a pas pu être relu. Réessaie.");
      return data ? { pseudonym: String(data.pseudonym), age: Number(data.age), level: String(data.level) } : null;
    },

    async getAccessToken() {
      // getSession renouvelle le jeton s'il a expiré.
      const { data } = await supabase().auth.getSession();
      return data.session?.access_token ?? null;
    },

    shrinkPhotos,
  };
}
