// PINs for pupils (and the guardian view). Stored as a SHA-256 hash, never in plain text.
// Why a fixed prefix: it stops two apps that hash the same PIN from sharing results.
// This is a local stand-in until accounts exist on the backend.

export function isValidPin(pin) {
  return /^\d{4}$/.test(pin);
}

export async function hashPin(pin) {
  const data = new TextEncoder().encode(`spell-and-say-pin:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyPin(pin, storedHash) {
  if (!storedHash) return true; // no PIN set: nothing to check
  return (await hashPin(pin)) === storedHash;
}
