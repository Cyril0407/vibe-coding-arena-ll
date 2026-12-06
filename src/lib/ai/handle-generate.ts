import { createHash } from "node:crypto";
import { audienceSchema, COURSE_PACK_SCHEMA_VERSION, type CoursePack } from "../contracts/course-pack";
import { detectCourseFileType, validateCoursePages, type CourseUploadError } from "../upload/validate-course-file";
import type { Audience, GenerationMeta, GenerationResult } from "./generate-course-pack";
import type { CourseFile } from "./prompt";

export type StudentProfile = { id: string; age: number; level: string };

/** L'accès à la base dont la route a besoin, toujours filtré par l'élève vérifié. */
export type GenerationStore = {
  findProfile: (studentId: string) => Promise<StudentProfile | null>;
  findPack: (studentId: string, fingerprint: string) => Promise<{ id: string; pack: CoursePack } | null>;
  /** Générations depuis une date, pour un élève, ou pour toute l'application quand studentId vaut null. */
  countGenerations: (studentId: string | null, since: Date) => Promise<number>;
  /** Inscrit une génération et rend son identifiant, pour pouvoir l'annuler si elle dépasse une limite. */
  recordGeneration: (studentId: string) => Promise<string>;
  cancelGeneration: (generationId: string) => Promise<void>;
  savePack: (studentId: string, fingerprint: string, pack: CoursePack) => Promise<string>;
};

export type GenerateDeps = {
  verifyUser: (accessToken: string) => Promise<string | null>;
  store: GenerationStore;
  generate: (pages: CourseFile[], audience: Audience) => Promise<GenerationResult>;
  limits: { perStudentPerHour: number; perAppPerDay: number };
  now: () => number;
};

export type GenerateResponse = {
  status: number;
  body: { ok: true; packId: string | null; pack: CoursePack; cached: boolean } | { ok: false; code: string; message: string };
  /** Jetons, coût et durée, pour le journal du serveur seulement, jamais envoyés au navigateur. */
  meta?: GenerationMeta;
};

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

const fail = (status: number, code: string, message: string): GenerateResponse => ({
  status,
  body: { ok: false, code, message },
});

const FILE_ERRORS: Record<CourseUploadError, GenerateResponse> = {
  empty: fail(400, "empty", "Aucune page reçue, ou une page est vide."),
  too_many_pages: fail(400, "too_many_pages", "Envoie 1 à 10 photos, ou un seul PDF."),
  too_large: fail(413, "too_large", "L'envoi dépasse 4 Mo. Envoie moins de pages ou un PDF plus léger."),
  unsupported_type: fail(415, "unsupported_type", "Envoie des photos (JPEG, PNG, WebP) ou un PDF."),
};

export const UNEXPECTED_ERROR = fail(502, "generation_failed", "L'IA n'a pas pu préparer ce cours. Joue avec le cours de démonstration.");

const GENERATION_ERRORS = {
  too_long: fail(413, "too_long", "Le cours est trop long pour une seule aventure. Envoie seulement le chapitre à réviser."),
  upstream_error: UNEXPECTED_ERROR,
  refused: fail(502, "generation_failed", "L'IA n'a pas pu transformer ce document. Essaie avec un autre cours."),
  truncated: fail(502, "generation_failed", "Le cours est trop long pour une seule aventure. Envoie une partie du cours."),
  invalid_output: fail(502, "generation_failed", "L'IA n'a pas réussi à préparer ce cours. Réessaie dans un instant."),
  // Message fixe : la personne photographiée n'est jamais décrite, ni à l'élève ni dans le journal (D-027).
  person: fail(422, "person_photo", "Flamel ne transforme pas les photos de personnes. Photographie ton cours."),
} as const;

/** Contrôle l'envoi, puis vérifie le type réel de chaque page. L'empreinte couvre toutes les pages dans leur ordre. */
async function readCourse(files: File[]): Promise<{ pages: CourseFile[]; pagesDigest: string } | GenerateResponse> {
  const declared = validateCoursePages(files);
  if (!declared.ok) return FILE_ERRORS[declared.reason];
  const fingerprint = createHash("sha256");
  const pages: CourseFile[] = [];
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mimeType = detectCourseFileType(bytes);
    if (mimeType === null || mimeType !== file.type) return FILE_ERRORS.unsupported_type;
    fingerprint.update(createHash("sha256").update(bytes).digest());
    pages.push({ mimeType, base64: Buffer.from(bytes).toString("base64") });
  }
  return { pages, pagesDigest: fingerprint.digest("hex") };
}

/** Un même cours redonne le même pack seulement pour la même version du contrat, le même âge et le même niveau. */
/** Change quand le tri de la photo change : un pack rangé avant D-027 n'a pas eu le refus des photos de personne, il n'est plus resservi. */
const PHOTO_SORTING = "D-027";

const packFingerprint = (pagesDigest: string, audience: Audience) =>
  createHash("sha256")
    .update(JSON.stringify([COURSE_PACK_SCHEMA_VERSION, PHOTO_SORTING, audience.age, audience.level, pagesDigest]))
    .digest("hex");

/**
 * Réserve une génération : l'événement est inscrit d'abord, puis les compteurs sont relus en l'incluant.
 * Des envois simultanés se voient donc entre eux, et une réservation en trop est annulée.
 */
async function reserveGeneration(deps: GenerateDeps, studentId: string): Promise<GenerateResponse | null> {
  const generationId = await deps.store.recordGeneration(studentId);
  const now = deps.now();
  let today: number;
  let thisHour: number;
  try {
    today = await deps.store.countGenerations(null, new Date(now - DAY_MS));
    thisHour = await deps.store.countGenerations(studentId, new Date(now - HOUR_MS));
  } catch (error) {
    await deps.store.cancelGeneration(generationId);
    throw error;
  }
  if (today <= deps.limits.perAppPerDay && thisHour <= deps.limits.perStudentPerHour) return null;

  await deps.store.cancelGeneration(generationId);
  return today > deps.limits.perAppPerDay
    ? fail(429, "rate_limited", "Flamel a atteint sa limite du jour. Réessaie demain.")
    : fail(429, "rate_limited", "Tu as transformé beaucoup de cours cette heure-ci. Rejoue un cours déjà prêt.");
}

/**
 * La route de génération, sans dépendance à Next.js pour être testée seule.
 * Ordre : élève vérifié, fichier contrôlé, registre des cours déjà faits, limites, Claude, archivage.
 * Le fichier ne quitte jamais la mémoire, il n'est écrit nulle part.
 */
export async function handleGenerate(
  input: { accessToken: string | null; readPages: () => Promise<File[]> },
  deps: GenerateDeps,
): Promise<GenerateResponse> {
  const studentId = input.accessToken ? await deps.verifyUser(input.accessToken) : null;
  if (!studentId) return fail(401, "not_signed_in", "Session expirée. Recharge la page.");

  const read = await readCourse(await input.readPages());
  if ("status" in read) return read;

  const profile = await deps.store.findProfile(studentId);
  const audience = audienceSchema.safeParse({ age: profile?.age, level: profile?.level });
  if (!audience.success) return fail(409, "profile_missing", "Crée ton personnage avant d'envoyer un cours.");

  const fingerprint = packFingerprint(read.pagesDigest, audience.data);
  const known = await deps.store.findPack(studentId, fingerprint);
  if (known) return { status: 200, body: { ok: true, packId: known.id, pack: known.pack, cached: true } };

  const limited = await reserveGeneration(deps, studentId);
  if (limited) return limited;

  const result = await deps.generate(read.pages, audience.data);
  if (!result.ok) return { ...GENERATION_ERRORS[result.reason], meta: result.meta };

  // Le pack est payé : une panne de l'archivage ne doit pas le jeter, l'élève le reçoit quand même.
  let packId: string | null = null;
  try {
    packId = await deps.store.savePack(studentId, fingerprint, result.pack);
  } catch (error) {
    console.error("course-packs, archivage du pack en échec", error instanceof Error ? error.message : "inconnue");
  }
  return { status: 200, body: { ok: true, packId, pack: result.pack, cached: false }, meta: result.meta };
}
