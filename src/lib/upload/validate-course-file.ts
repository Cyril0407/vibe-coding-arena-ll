/**
 * 4 Mo au plus pour tout l'envoi : une fonction Vercel refuse tout envoi au-dessus de 4,5 Mo.
 * Les photos de téléphone passent sous cette limite grâce à shrinkPhotos, appelé avant l'envoi.
 */
export const MAX_COURSE_FILE_BYTES = 4 * 1024 * 1024;
/** 1 à 10 photos, ou un seul PDF. */
export const MAX_COURSE_PAGES = 10;

export const ALLOWED_COURSE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type AllowedCourseMimeType = (typeof ALLOWED_COURSE_MIME_TYPES)[number];

export type CourseFileCheck =
  | { ok: true; mimeType: AllowedCourseMimeType }
  | { ok: false; reason: CourseUploadError };

export type CourseUploadError = "empty" | "too_large" | "unsupported_type" | "too_many_pages";

function isAllowedMimeType(value: string): value is AllowedCourseMimeType {
  return (ALLOWED_COURSE_MIME_TYPES as readonly string[]).includes(value);
}

/**
 * Premier contrôle côté serveur, sur la taille et le type déclaré, avant de lire le fichier.
 * Le type réel se vérifie ensuite sur les premiers octets avec detectCourseFileType.
 */
export function validateCourseFile(file: { size: number; type: string }): CourseFileCheck {
  if (file.size === 0) return { ok: false, reason: "empty" };
  if (file.size > MAX_COURSE_FILE_BYTES) return { ok: false, reason: "too_large" };
  if (!isAllowedMimeType(file.type)) return { ok: false, reason: "unsupported_type" };
  return { ok: true, mimeType: file.type };
}

/** Contrôle de l'envoi entier : nombre de pages, taille totale, types déclarés. */
export function validateCoursePages(
  pages: { size: number; type: string }[],
): { ok: true } | { ok: false; reason: CourseUploadError } {
  if (pages.length === 0) return { ok: false, reason: "empty" };
  for (const page of pages) {
    const check = validateCourseFile(page);
    if (!check.ok) return check;
  }
  const hasPdf = pages.some((page) => page.type === "application/pdf");
  if (pages.length > MAX_COURSE_PAGES || (hasPdf && pages.length > 1)) return { ok: false, reason: "too_many_pages" };
  const total = pages.reduce((sum, page) => sum + page.size, 0);
  if (total > MAX_COURSE_FILE_BYTES) return { ok: false, reason: "too_large" };
  return { ok: true };
}

const SIGNATURES: { type: AllowedCourseMimeType; offset: number; bytes: number[] }[] = [
  { type: "application/pdf", offset: 0, bytes: [0x25, 0x50, 0x44, 0x46, 0x2d] },
  { type: "image/jpeg", offset: 0, bytes: [0xff, 0xd8, 0xff] },
  { type: "image/png", offset: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] },
  { type: "image/webp", offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] },
];

const RIFF = [0x52, 0x49, 0x46, 0x46];

const startsWith = (content: Uint8Array, offset: number, expected: number[]) =>
  content.length >= offset + expected.length && expected.every((byte, i) => content[offset + i] === byte);

/** Le type réel du fichier, lu dans ses premiers octets, ou null s'il n'est ni une image acceptée ni un PDF. */
export function detectCourseFileType(content: Uint8Array): AllowedCourseMimeType | null {
  for (const signature of SIGNATURES) {
    if (signature.type === "image/webp" && !startsWith(content, 0, RIFF)) continue;
    if (startsWith(content, signature.offset, signature.bytes)) return signature.type;
  }
  return null;
}
