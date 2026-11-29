import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkSpelling, checkMeaning, checkSentence } from '../src/lib/grading.js';

test('spelling ignores case and surrounding spaces only', () => {
  assert.equal(checkSpelling('  Beautiful ', 'beautiful'), true);
  assert.equal(checkSpelling('beutiful', 'beautiful'), false, 'a wrong letter must be corrected, not accepted');
});

test('meaning matches only approved phrasings', () => {
  const accepted = ['pleasing', 'lovely'];
  assert.equal(checkMeaning('Lovely', accepted), true);
  assert.equal(checkMeaning('very nice', accepted), false);
});

test('sentence must use the word, with allowed endings', () => {
  assert.equal(checkSentence('The dogs ran to the park today.', 'dog').usesWord, true);
  assert.equal(checkSentence('The cat sat on the mat.', 'dog').usesWord, false);
  assert.equal(checkSentence('We were stopping at the shop.', 'stop').usesWord, true, '-ing form counts');
});

test('sentence must have enough words', () => {
  const short = checkSentence('Dog runs.', 'dog');
  assert.equal(short.tooShort, true);
  assert.equal(short.ok, false);
});

test('word inside another word does not count', () => {
  assert.equal(checkSentence('The island is big and green.', 'land').usesWord, false);
});
