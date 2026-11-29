import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bandFor, CLASSES } from '../src/lib/levels.js';
import { AVATARS, avatarById } from '../src/lib/avatars.js';

const load = (name) => JSON.parse(readFileSync(new URL(`../src/content/${name}`, import.meta.url)));
const lists = { guided: load('kg-p1.json'), flexible: load('p2-p3.json'), independent: load('p4-p6.json') };
const allWords = Object.values(lists).flatMap((l) => l.words);

test('every class maps to exactly one band with the brief rules', () => {
  for (const c of CLASSES) assert.ok(bandFor(c).name);
  assert.equal(bandFor('KG').parentHelp, true);
  assert.equal(bandFor('P2').sentenceStep, false);
  assert.equal(bandFor('P3').sentenceStep, true, 'P3 gets the sentence and meaning steps per the brief');
  assert.equal(bandFor('P6').meaningStep, true);
});

test('P4 to P6 words all have a meaning and accepted answers', () => {
  for (const entry of lists.independent.words) {
    assert.ok(entry.meaning, `${entry.word} has no meaning`);
    assert.ok(entry.acceptableMeanings.length >= 2, `${entry.word} needs at least 2 accepted answers`);
  }
});

test('words are lowercase letters only and not duplicated within a band', () => {
  for (const list of Object.values(lists)) {
    const seen = new Set();
    for (const { word } of list.words) {
      assert.match(word, /^[a-z]+$/, `${word} has non-letter characters`);
      assert.ok(!seen.has(word), `${word} is duplicated`);
      seen.add(word);
    }
  }
});

test('every word belongs to a class the band covers', () => {
  for (const [bandName, list] of Object.entries(lists)) {
    for (const { word, classes } of list.words) {
      for (const c of classes) assert.equal(bandFor(c).name, bandName, `${word} is in the wrong band`);
    }
  }
  assert.ok(allWords.length > 0);
});

test('every starter word has an example sentence that uses the word', () => {
  for (const entry of allWords) {
    assert.ok(entry.exampleSentence, `${entry.word} has no example sentence`);
    assert.match(entry.exampleSentence.toLowerCase(), new RegExp(`\\b${entry.word}`), `${entry.word} is not in its own example`);
  }
});

test('tips file has unique pattern ids and both wordings', () => {
  const tips = load('tips.json').patterns;
  assert.equal(new Set(tips.map((t) => t.id)).size, tips.length);
  for (const t of tips) {
    assert.ok(t.tip && t.tipKg, `${t.id} needs tip and tipKg`);
  }
});

test('avatars have unique ids and lookup works', () => {
  const ids = AVATARS.map((a) => a.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(avatarById('owl').label, 'Owl');
  assert.throws(() => avatarById('photo.jpg'));
});
