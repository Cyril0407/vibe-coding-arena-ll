import { describe, expect, it } from "vitest";
import { RELAY_CHUNK_CHARS, createPhotoAssembler, isRelayCode, splitPhoto } from "./photo-relay";

const ID = "123e4567-e89b-42d3-a456-426614174000";
const photo = "QUJD".repeat(Math.ceil((RELAY_CHUNK_CHARS * 2.5) / 4));

describe("relais de photos", () => {
  it("rassemble une photo découpée, même reçue dans le désordre", () => {
    const chunks = splitPhoto(ID, "image/jpeg", photo);
    expect(chunks).toHaveLength(3);
    const add = createPhotoAssembler();
    expect(add(chunks[2])).toBeNull();
    expect(add(chunks[0])).toBeNull();
    expect(add(chunks[1])).toEqual({ id: ID, type: "image/jpeg", base64: photo });
  });

  it("ne rend une photo qu'une fois, même si un morceau revient", () => {
    const [only] = splitPhoto(ID, "image/png", "QUJD");
    const add = createPhotoAssembler();
    expect(add(only)).not.toBeNull();
    expect(add(only)).toBeNull();
  });

  it("refuse les morceaux mal formés ou d'un autre type", () => {
    const add = createPhotoAssembler();
    const [chunk] = splitPhoto(ID, "image/jpeg", "QUJD");
    expect(add({ ...chunk, type: "text/html" })).toBeNull();
    expect(add({ ...chunk, id: "pas-un-code" })).toBeNull();
    expect(add({ ...chunk, data: "<script>" })).toBeNull();
    expect(add({ ...chunk, index: 5 })).toBeNull();
    expect(add({ ...chunk, total: 10_000 })).toBeNull();
    expect(add(null)).toBeNull();
  });

  it("n'accepte qu'un code de canal aléatoire", () => {
    expect(isRelayCode(ID)).toBe(true);
    expect(isRelayCode("flamel")).toBe(false);
    expect(isRelayCode(undefined)).toBe(false);
  });
});
