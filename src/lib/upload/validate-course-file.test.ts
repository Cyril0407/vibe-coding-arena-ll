import { describe, expect, it } from "vitest";
import { MAX_COURSE_FILE_BYTES, validateCourseFile } from "./validate-course-file";

describe("validateCourseFile", () => {
  it("accepts a photo of a course", () => {
    expect(validateCourseFile({ size: 2_000_000, type: "image/jpeg" })).toEqual({
      ok: true,
      mimeType: "image/jpeg",
    });
  });

  it("accepts a PDF at the exact size limit", () => {
    expect(validateCourseFile({ size: MAX_COURSE_FILE_BYTES, type: "application/pdf" }).ok).toBe(true);
  });

  it("rejects an empty file", () => {
    expect(validateCourseFile({ size: 0, type: "image/png" })).toEqual({ ok: false, reason: "empty" });
  });

  it("rejects a file over 10 MB", () => {
    expect(validateCourseFile({ size: MAX_COURSE_FILE_BYTES + 1, type: "image/png" })).toEqual({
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
