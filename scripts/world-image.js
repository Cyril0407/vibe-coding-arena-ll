import assert from "node:assert/strict";

/** @param {Buffer} buffer @param {string} context @returns {[number, number]} */
export function pngDimensions(buffer, context) {
  // The PNG format fixes the signature, IHDR offsets and network byte order.
  assert(buffer.length >= 24 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), `${context} : signature PNG invalide.`);
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  assert(width > 0 && height > 0, `${context} : dimensions PNG invalides.`);
  return [width, height];
}
