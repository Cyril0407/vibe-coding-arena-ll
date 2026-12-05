import { z } from "zod";
import { parseAdventureSave, type AdventureSave } from "../../lib/contracts/adventure-progress";

export { parseAdventureSave, type AdventureSave } from "../../lib/contracts/adventure-progress";

export const SAVE_FAILED_MESSAGE = "Ta progression ne peut pas être gardée sur cet appareil.";

export function nextSaveMessage(current: string, saved: boolean): string {
  if (!saved) return SAVE_FAILED_MESSAGE;
  return current === SAVE_FAILED_MESSAGE ? "" : current;
}

const uuid = z.string().uuid();

const SAVE_KEY_PREFIX = "flamel.adventure.v1.";
const MAX_SAVE_CHARS = 2_000_000;

function saveKey(ownerId: string | null): string | null {
  if (ownerId === null) return `${SAVE_KEY_PREFIX}demo`;
  return uuid.safeParse(ownerId).success ? `${SAVE_KEY_PREFIX}${ownerId}` : null;
}

/** Each anonymous student has a separate slot; the offline demo has its own slot. */
export function readAdventureSave(ownerId: string | null): AdventureSave | null {
  const key = saveKey(ownerId);
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw || raw.length > MAX_SAVE_CHARS) return null;
    const value: unknown = JSON.parse(raw);
    const saved = parseAdventureSave(value);
    return saved?.ownerId === ownerId ? saved : null;
  } catch {
    return null;
  }
}

/** False lets the interface explain that this browser could not retain the checkpoint. */
export function writeAdventureSave(value: AdventureSave): boolean {
  const saved = parseAdventureSave(value);
  if (!saved) return false;
  const key = saveKey(saved.ownerId);
  if (!key) return false;
  try {
    const serialized = JSON.stringify(saved);
    if (serialized.length > MAX_SAVE_CHARS) return false;
    localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}
