import { createHash } from "node:crypto";
import { audienceSchema, type CoursePack } from "../contracts/course-pack";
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
  recordGeneration: (studentId: string) => Promise<void>;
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
  body: { ok: true; packId: string; pack: CoursePack; cached: boolean } | { ok: false; code: string; message: string };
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
} as const;

/** Contrôle l'envoi, puis vérifie le type réel de chaque page. L'empreinte couvre toutes les pages dans leur ordre. */
async function readCourse(files: File[]): Promise<{ pages: CourseFile[]; fingerprint: string } | GenerateResponse> {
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
  return { pages, fingerprint: fingerprint.digest("hex") };
}

async function checkLimits(deps: GenerateDeps, studentId: string): Promise<GenerateResponse | null> {
  const now = deps.now();
  const today = await deps.store.countGenerations(null, new Date(now - DAY_MS));
  if (today >= deps.limits.perAppPerDay) {
    return fail(429, "rate_limited", "Flamel a atteint sa limite du jour. Joue avec le cours de démonstration.");
  }
  const thisHour = await deps.store.countGenerations(studentId, new Date(now - HOUR_MS));
  if (thisHour >= deps.limits.perStudentPerHour) {
    return fail(429, "rate_limited", "Tu as transformé beaucoup de cours cette heure-ci. Rejoue un cours déjà prêt.");
  }
  return null;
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

  const known = await deps.store.findPack(studentId, read.fingerprint);
  if (known) return { status: 200, body: { ok: true, packId: known.id, pack: known.pack, cached: true } };

  const limited = await checkLimits(deps, studentId);
  if (limited) return limited;
  await deps.store.recordGeneration(studentId);

  const result = await deps.generate(read.pages, audience.data);
  if (!result.ok) return { ...GENERATION_ERRORS[result.reason], meta: result.meta };

  const packId = await deps.store.savePack(studentId, read.fingerprint, result.pack);
  return { status: 200, body: { ok: true, packId, pack: result.pack, cached: false }, meta: result.meta };
}
