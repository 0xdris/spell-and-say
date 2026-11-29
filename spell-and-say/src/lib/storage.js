// On-device storage for pupils and their review cards.
// Why localStorage for now: no backend yet, and it works offline. When Supabase
// lands, this module is the only place that changes; the screens keep the same API.

const PUPILS_KEY = 'sas.pupils.v1';
const CARDS_KEY = 'sas.cards.v1';

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    // Corrupt data should not stop a child from practising. Start clean.
    return fallback;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function loadPupils() {
  return read(PUPILS_KEY, []);
}

export function savePupils(pupils) {
  write(PUPILS_KEY, pupils);
}

// Cards are keyed by pupil id, then by word id, so each pupil has their own review history.
export function loadCards(pupilId) {
  return read(CARDS_KEY, {})[pupilId] || {};
}

export function saveCards(pupilId, cards) {
  const all = read(CARDS_KEY, {});
  all[pupilId] = cards;
  write(CARDS_KEY, all);
}

// Removes a pupil's review history. Used when a guardian deletes a pupil.
export function deleteCards(pupilId) {
  const all = read(CARDS_KEY, {});
  delete all[pupilId];
  write(CARDS_KEY, all);
}

export function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
