export const MAX_COURSE_FILE_BYTES = 10 * 1024 * 1024;

export const ALLOWED_COURSE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type AllowedCourseMimeType = (typeof ALLOWED_COURSE_MIME_TYPES)[number];

export type CourseFileCheck =
  | { ok: true; mimeType: AllowedCourseMimeType }
  | { ok: false; reason: "empty" | "too_large" | "unsupported_type" };

function isAllowedMimeType(value: string): value is AllowedCourseMimeType {
  return (ALLOWED_COURSE_MIME_TYPES as readonly string[]).includes(value);
}

/**
 * Server-side gate for uploaded course material.
 * The declared MIME type is only a first filter; content sniffing happens
 * where the bytes are read.
 */
export function validateCourseFile(file: { size: number; type: string }): CourseFileCheck {
  if (file.size === 0) return { ok: false, reason: "empty" };
  if (file.size > MAX_COURSE_FILE_BYTES) return { ok: false, reason: "too_large" };
  if (!isAllowedMimeType(file.type)) return { ok: false, reason: "unsupported_type" };
  return { ok: true, mimeType: file.type };
}
