import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { areaStatus, stickerStatus, masteryCounts, WEEK_MS, AREAS } from '../src/lib/progress.js';
import { longestStreak, currentStreak } from '../src/lib/streak.js';

const load = (name) => JSON.parse(readFileSync(new URL(`../src/content/${name}`, import.meta.url)));
const p23 = load('p2-p3.json').words;
const kg = load('kg-p1.json').words;

test('first area is open on day one, later areas open one week apart', () => {
  const created = 1_000_000;
  const day0 = areaStatus(created, created);
  assert.equal(day0[0].unlocked, true);
  assert.equal(day0[1].unlocked, false);
  const week1 = areaStatus(created, created + WEEK_MS);
  assert.equal(week1[1].unlocked, true);
  assert.equal(week1[2].unlocked, false);
});

test('a locked area reports whole days until it opens, never zero', () => {
  const created = 0;
  const areas = areaStatus(created, 1);
  assert.ok(areas[1].daysUntilOpen >= 1);
});

test('area list does not run past the number of areas', () => {
  const areas = areaStatus(0, 100 * WEEK_MS);
  assert.equal(areas.length, AREAS.length);
  assert.ok(areas.every((a) => a.unlocked));
});

test('sticker N unlocks on streak day N', () => {
  const stickers = stickerStatus(3);
  assert.equal(stickers[0].unlocked, true);
  assert.equal(stickers[2].unlocked, true);
  assert.equal(stickers[3].unlocked, false);
  assert.equal(stickers[3].unlockDay, 4);
});

test('mastery counts words at box 3 or higher as mastered', () => {
  const cards = {
    cat: { wordId: 'cat', box: 3, misses: 0 },
    dog: { wordId: 'dog', box: 1, misses: 2 },
    sun: { wordId: 'sun', box: 0, misses: 0 },
  };
  const { mastered, needsPractice } = masteryCounts(cards);
  assert.equal(mastered, 1);
  assert.deepEqual(needsPractice, ['dog']);
});

test('longest streak keeps the best run even after a gap', () => {
  const days = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-10', '2026-11-11'];
  assert.equal(longestStreak(days), 3);
  assert.equal(longestStreak([]), 0);
});

test('current streak counts back from today or yesterday', () => {
  assert.equal(currentStreak(['2026-11-28', '2026-11-29'], '2026-11-29'), 2);
  assert.equal(currentStreak(['2026-11-27', '2026-11-28'], '2026-11-29'), 2, 'streak is kept until the day passes');
  assert.equal(currentStreak(['2026-11-25'], '2026-11-29'), 0);
});

test('every P2 and P3 word has a meaning the pupil can type', () => {
  for (const w of p23) {
    assert.ok(w.meaning, `${w.word} has no meaning`);
    assert.ok(w.acceptableMeanings.length >= 2, `${w.word} needs at least 2 accepted answers`);
  }
});

test('KG and P1 content words have an emoji, sight words do not need one', () => {
  for (const w of kg.filter((x) => !x.sightWord)) assert.ok(w.emoji, `${w.word} has no emoji`);
});
