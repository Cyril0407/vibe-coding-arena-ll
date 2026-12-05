import { describe, expect, it } from "vitest";
import { edgeForPages, fitWithin } from "./shrink-photo";

describe("fitWithin, the size a photo is reduced to before upload", () => {
  it("leaves a small photo untouched", () => {
    expect(fitWithin(1200, 900, 2576)).toEqual({ width: 1200, height: 900 });
  });

  it("shrinks a 12 megapixel portrait photo and keeps its proportions", () => {
    expect(fitWithin(3024, 4032, 2576)).toEqual({ width: 1932, height: 2576 });
  });

  it("shrinks a landscape photo by its width", () => {
    expect(fitWithin(4032, 3024, 2576)).toEqual({ width: 2576, height: 1932 });
  });

  it("never returns an empty side for a very thin image", () => {
    expect(fitWithin(10_000, 1, 2576).height).toBe(1);
  });
});

describe("edgeForPages, sharper photos when there are few of them", () => {
  it("keeps full detail for 1 to 3 pages, the largest edge Claude reads without downscaling", () => {
    expect(edgeForPages(1)).toBe(2576);
    expect(edgeForPages(3)).toBe(2576);
  });

  it("shrinks more from 4 pages so that 10 photos stay under 4 MB", () => {
    expect(edgeForPages(4)).toBe(1600);
    expect(edgeForPages(10)).toBe(1600);
  });
});
