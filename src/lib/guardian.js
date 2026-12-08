// Guardian PIN, stored on this device only.
// Why: a guardian view needs a lock so a child cannot open it by accident. This is
// a stand-in. When the Supabase backend lands, guardians sign in with an account
// and this module is replaced. The PIN is stored as a SHA-256 hash, not in plain text.

const PIN_KEY = 'sas.guardian.v1';

async function hashPin(pin) {
  const data = new TextEncoder().encode(`sas:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function hasGuardianPin() {
  return Boolean(localStorage.getItem(PIN_KEY));
}

export async function setGuardianPin(pin) {
  localStorage.setItem(PIN_KEY, await hashPin(pin));
}

export async function checkGuardianPin(pin) {
  return localStorage.getItem(PIN_KEY) === (await hashPin(pin));
}
