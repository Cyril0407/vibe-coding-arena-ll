import { describe, expect, it } from "vitest";
import { byCodeUnit } from "./world-configs.js";

describe("byCodeUnit", () => {
  it("range par code de caractère, sans dépendre de la langue de la machine", () => {
    const names = ["zeta.json", "Alpha.json", "écho.json", "echo.json", "a.json", "b-2.json", "b_1.json"];
    expect([...names].sort(byCodeUnit)).toEqual(["Alpha.json", "a.json", "b-2.json", "b_1.json", "echo.json", "zeta.json", "écho.json"]);
  });

  it("rend 0 pour deux noms identiques", () => {
    expect(byCodeUnit("a", "a")).toBe(0);
  });
});
