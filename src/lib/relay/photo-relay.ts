/**
 * Relais de photos du téléphone vers l'écran du site, par un canal Supabase Realtime éphémère.
 * Rien n'est stocké : le téléphone découpe la photo réduite en morceaux, l'écran les rassemble,
 * puis envoie lui-même le cours à /api/course-packs, qui contrôle le fichier comme d'habitude.
 */

/** Morceau de photo encodée en base64, sous la limite d'un message Realtime. */
export const RELAY_CHUNK_CHARS = 120_000;
/** Une photo réduite pèse environ 1 Mo ; au-delà de 4 Mo, elle est refusée. */
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const MAX_CHUNKS = Math.ceil((MAX_PHOTO_BYTES * 4) / 3 / RELAY_CHUNK_CHARS) + 1;
const MAX_PENDING_PHOTOS = 3;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const CODE_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export type RelayImageType = (typeof IMAGE_TYPES)[number];

export interface RelayChunk {
  id: string;
  index: number;
  total: number;
  type: RelayImageType;
  data: string;
}

export const RELAY_EVENTS = {
  /** Le téléphone arrive sur le canal. */
  hello: "hello",
  /** L'écran répond qu'il écoute. */
  ready: "ready",
  chunk: "chunk",
  /** L'écran confirme qu'une photo est arrivée entière. */
  received: "received",
  /** Le téléphone demande à l'écran de lancer l'aventure. */
  submit: "submit",
} as const;

/** Le code du canal : un identifiant aléatoire impossible à deviner, affiché seulement dans le QR code. */
export function createRelayCode(): string {
  return crypto.randomUUID();
}

export function isRelayCode(value: unknown): value is string {
  return typeof value === "string" && CODE_PATTERN.test(value);
}

export const relayChannelName = (code: string) => `flamel-relay-${code}`;

export function isRelayImageType(value: unknown): value is RelayImageType {
  return IMAGE_TYPES.some((type) => type === value);
}

/** Découpe une photo encodée en base64 en morceaux numérotés. */
export function splitPhoto(id: string, type: RelayImageType, base64: string): RelayChunk[] {
  const total = Math.max(1, Math.ceil(base64.length / RELAY_CHUNK_CHARS));
  return Array.from({ length: total }, (_, index) => ({
    id, index, total, type, data: base64.slice(index * RELAY_CHUNK_CHARS, (index + 1) * RELAY_CHUNK_CHARS),
  }));
}

function parseChunk(value: unknown): RelayChunk | null {
  if (typeof value !== "object" || value === null) return null;
  const { id, index, total, type, data } = value as Record<string, unknown>;
  if (!isRelayCode(id) || !isRelayImageType(type) || typeof data !== "string" || data.length > RELAY_CHUNK_CHARS) return null;
  if (!Number.isInteger(total) || !Number.isInteger(index)) return null;
  const count = total as number;
  const position = index as number;
  if (count < 1 || count > MAX_CHUNKS || position < 0 || position >= count) return null;
  if (!/^[A-Za-z0-9+/=]*$/.test(data)) return null;
  return { id, index: position, total: count, type, data };
}

export interface AssembledPhoto {
  id: string;
  type: RelayImageType;
  base64: string;
}

/** Rassemble les morceaux reçus ; ignore tout morceau mal formé ou incohérent. */
export function createPhotoAssembler() {
  const pending = new Map<string, { type: RelayImageType; total: number; parts: (string | undefined)[]; count: number }>();
  const done = new Set<string>();

  return function add(value: unknown): AssembledPhoto | null {
    const chunk = parseChunk(value);
    if (!chunk || done.has(chunk.id)) return null;
    let photo = pending.get(chunk.id);
    if (!photo) {
      if (pending.size >= MAX_PENDING_PHOTOS) pending.delete(pending.keys().next().value as string);
      photo = { type: chunk.type, total: chunk.total, parts: new Array(chunk.total), count: 0 };
      pending.set(chunk.id, photo);
    }
    if (photo.type !== chunk.type || photo.total !== chunk.total || photo.parts[chunk.index] !== undefined) return null;
    photo.parts[chunk.index] = chunk.data;
    photo.count += 1;
    if (photo.count < photo.total) return null;
    pending.delete(chunk.id);
    done.add(chunk.id);
    const base64 = photo.parts.join("");
    if ((base64.length * 3) / 4 > MAX_PHOTO_BYTES) return null;
    return { id: chunk.id, type: photo.type, base64 };
  };
}

export async function fileToBase64(file: Blob): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (let start = 0; start < bytes.length; start += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
  }
  return btoa(binary);
}

export function base64ToFile(photo: AssembledPhoto, name: string): File {
  const binary = atob(photo.base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return new File([bytes], name, { type: photo.type });
}
