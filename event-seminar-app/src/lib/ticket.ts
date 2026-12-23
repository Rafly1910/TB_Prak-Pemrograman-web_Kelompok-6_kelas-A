import { randomInt } from "node:crypto";

// Tanpa karakter ambigu: 0/O dan 1/I/L agar mudah dibaca di lokasi acara.
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

function block() {
  return Array.from(
    { length: 4 },
    () => ALPHABET[randomInt(ALPHABET.length)],
  ).join("");
}

/**
 * Membuat kode tiket berformat TKT-XXXX-XXXX.
 * Memakai crypto.randomInt sehingga tidak dapat ditebak berurutan.
 * Keunikan tetap dijamin oleh constraint @unique di database.
 */
export function generateTicketCode() {
  return `TKT-${block()}-${block()}`;
}
