// Leitner-style spaced repetition.
// Why: the brief says pupils should focus on the words they find hard. A missed
// word drops back to box 0 and returns soon; a correct answer moves it up the
// boxes, so mastered words appear less often without disappearing.

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// Delay before a card is due again, indexed by box.
export const BOX_INTERVALS_MS = [0, 10 * MINUTE, HOUR, DAY, 3 * DAY, 7 * DAY];
const MAX_BOX = BOX_INTERVALS_MS.length - 1;

export function newCard(wordId, now = Date.now()) {
  return { wordId, box: 0, misses: 0, dueAt: now };
}

// Returns a new card; never mutates the input, so state stays easy to sync later.
export function review(card, correct, now = Date.now()) {
  const box = correct ? Math.min(card.box + 1, MAX_BOX) : 0;
  const misses = correct ? card.misses : card.misses + 1;
  return { ...card, box, misses, dueAt: now + BOX_INTERVALS_MS[box] };
}

// Picks a due card, weighting words with more misses so weak words come up
// more often. `rand` is injectable so the choice is testable.
export function pickNext(cards, now = Date.now(), rand = Math.random) {
  const due = cards.filter((c) => c.dueAt <= now);
  if (due.length === 0) return null;
  const weights = due.map((c) => 1 + c.misses);
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rand() * total;
  for (let i = 0; i < due.length; i++) {
    roll -= weights[i];
    if (roll < 0) return due[i];
  }
  return due[due.length - 1];
}
