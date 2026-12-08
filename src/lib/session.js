// Builds the list of words for a pupil's class and chooses the next one.
// Kept separate from the UI so it can be tested with plain data.

import kg from '../content/kg-p1.json' with { type: 'json' };
import p23 from '../content/p2-p3.json' with { type: 'json' };
import p46 from '../content/p4-p6.json' with { type: 'json' };
import { newCard, review, pickNext } from './srs.js';
import { bandFor } from './levels.js';

const ALL_WORDS = [...kg.words, ...p23.words, ...p46.words];

// Words for one class, with a stable id so review cards can be stored against them.
export function wordsForClass(classCode) {
  return ALL_WORDS.filter((w) => w.classes.includes(classCode)).map((w) => ({
    ...w,
    id: `${w.word}`,
  }));
}

// Ensures every word for the class has a review card, creating new ones for
// words the pupil has not met yet.
export function ensureCards(classCode, cards, now = Date.now()) {
  const next = { ...cards };
  for (const w of wordsForClass(classCode)) {
    if (!next[w.id]) next[w.id] = newCard(w.id, now);
  }
  return next;
}

export function nextWord(classCode, cards, now = Date.now()) {
  const card = pickNext(Object.values(ensureCards(classCode, cards, now)), now);
  if (!card) return null;
  return wordsForClass(classCode).find((w) => w.id === card.wordId) || null;
}

// Applies a result to a card and returns the updated card map.
export function recordResult(cards, wordId, correct, now = Date.now()) {
  const card = cards[wordId] || newCard(wordId, now);
  return { ...cards, [wordId]: review(card, correct, now) };
}

export function bandForClass(classCode) {
  return bandFor(classCode);
}
