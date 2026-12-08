import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newCard, review, pickNext, BOX_INTERVALS_MS } from '../src/lib/srs.js';

test('a miss resets the card to box 0 and counts it', () => {
  const now = 1_000_000;
  const card = { ...newCard('cat', now), box: 4, misses: 1 };
  const after = review(card, false, now);
  assert.equal(after.box, 0);
  assert.equal(after.misses, 2);
  assert.equal(after.dueAt, now + BOX_INTERVALS_MS[0]);
});

test('a correct answer moves the card up and never past the top box', () => {
  const now = 0;
  let card = newCard('cat', now);
  for (let i = 0; i < 20; i++) card = review(card, true, now);
  assert.equal(card.box, BOX_INTERVALS_MS.length - 1);
});

test('review does not mutate the input card', () => {
  const card = newCard('cat', 0);
  review(card, false, 0);
  assert.equal(card.misses, 0);
});

test('pickNext skips cards that are not due yet', () => {
  const cards = [{ wordId: 'a', box: 2, misses: 0, dueAt: 500 }];
  assert.equal(pickNext(cards, 100), null);
  assert.equal(pickNext(cards, 600).wordId, 'a');
});

test('pickNext favours words with more misses', () => {
  const cards = [
    { wordId: 'easy', box: 1, misses: 0, dueAt: 0 },
    { wordId: 'hard', box: 0, misses: 4, dueAt: 0 },
  ];
  // Weights are 1 ('easy') and 5 ('hard'), total 6. A roll of 0.5 becomes 3,
  // which is past 'easy' (weight 1), so it lands on 'hard'.
  assert.equal(pickNext(cards, 0, () => 0.5).wordId, 'hard');
  // roll = 0 lands on 'easy'.
  assert.equal(pickNext(cards, 0, () => 0).wordId, 'easy');
});
