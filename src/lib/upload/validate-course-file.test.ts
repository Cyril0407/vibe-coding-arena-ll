import { describe, expect, it } from "vitest";
import {
  detectCourseFileType,
  MAX_COURSE_FILE_BYTES,
  MAX_COURSE_PAGES,
  validateCourseFile,
  validateCoursePages,
} from "./validate-course-file";

const MB = 1024 * 1024;
const bytes = (...values: number[]) => new Uint8Array([...values, 0, 0, 0, 0, 0, 0, 0, 0]);
const ascii = (text: string) => Array.from(text, (char) => char.charCodeAt(0));

describe("validateCourseFile", () => {
  it("accepts a photo of a course", () => {
    expect(validateCourseFile({ size: 2_000_000, type: "image/jpeg" })).toEqual({
      ok: true,
      mimeType: "image/jpeg",
    });
  });

  it("caps uploads at 4 MB, under the 4.5 MB request limit of Vercel functions", () => {
    expect(MAX_COURSE_FILE_BYTES).toBe(4 * MB);
  });

  it("accepts a PDF at the exact size limit", () => {
    expect(validateCourseFile({ size: MAX_COURSE_FILE_BYTES, type: "application/pdf" }).ok).toBe(true);
  });

  it("rejects an empty file", () => {
    expect(validateCourseFile({ size: 0, type: "image/png" })).toEqual({ ok: false, reason: "empty" });
  });

  it("rejects a file of 11 MB", () => {
    expect(validateCourseFile({ size: 11 * MB, type: "application/pdf" })).toEqual({
      ok: false,
      reason: "too_large",
    });
  });

  it("rejects executable or script content", () => {
    expect(validateCourseFile({ size: 100, type: "text/html" })).toEqual({
      ok: false,
      reason: "unsupported_type",
    });
  });
});

describe("detectCourseFileType, the real type read from the first bytes", () => {
  it.each([
    ["application/pdf", bytes(...ascii("%PDF-1.7"))],
    ["image/jpeg", bytes(0xff, 0xd8, 0xff, 0xe0)],
    ["image/png", bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)],
    ["image/webp", bytes(...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP"))],
  ])("recognises %s", (type, content) => {
    expect(detectCourseFileType(content)).toBe(type);
  });

  it("does not recognise a script renamed to .pdf", () => {
    expect(detectCourseFileType(new TextEncoder().encode("<script>alert(1)</script>"))).toBeNull();
  });

  it("does not recognise a file too short to carry a signature", () => {
    expect(detectCourseFileType(new Uint8Array([0x25, 0x50]))).toBeNull();
  });
});

describe("validateCoursePages, the whole upload", () => {
  const photo = { size: 400_000, type: "image/jpeg" };
  const pdf = { size: 1_000_000, type: "application/pdf" };

  it("accepts up to 10 photos", () => {
    expect(MAX_COURSE_PAGES).toBe(10);
    expect(validateCoursePages(Array(10).fill(photo))).toEqual({ ok: true });
  });

  it("accepts a single PDF", () => {
    expect(validateCoursePages([pdf])).toEqual({ ok: true });
  });

  it("rejects an upload without any page", () => {
    expect(validateCoursePages([])).toEqual({ ok: false, reason: "empty" });
  });

  it("rejects an eleventh photo", () => {
    expect(validateCoursePages(Array(11).fill(photo))).toEqual({ ok: false, reason: "too_many_pages" });
  });

  it("rejects a PDF mixed with photos, or two PDF", () => {
    expect(validateCoursePages([pdf, photo])).toEqual({ ok: false, reason: "too_many_pages" });
    expect(validateCoursePages([pdf, pdf])).toEqual({ ok: false, reason: "too_many_pages" });
  });

  it("caps the total at 4 MB, not each page", () => {
    expect(validateCoursePages(Array(5).fill({ size: 900_000, type: "image/jpeg" }))).toEqual({
      ok: false,
      reason: "too_large",
    });
  });

  it("rejects the upload when one page has a forbidden type", () => {
    expect(validateCoursePages([photo, { size: 10, type: "text/html" }])).toEqual({
      ok: false,
      reason: "unsupported_type",
    });
  });
});
