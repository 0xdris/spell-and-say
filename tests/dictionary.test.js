import { test } from 'node:test';
import assert from 'node:assert/strict';
import { unknownWords } from '../src/lib/dictionary.js';
import { hashPin, verifyPin, isValidPin } from '../src/lib/pin.js';

const dict = new Set(['the', 'cat', 'sat', 'on', 'mat', 'dog', 'run', 'fast']);

test('known words pass the dictionary check', () => {
  assert.deepEqual(unknownWords('The cat sat on the mat.', dict), []);
});

test('misspelt words are flagged once each', () => {
  assert.deepEqual(unknownWords('The catt sat catt.', dict), ['catt']);
});

test('capitalised names after the first word are not flagged', () => {
  assert.deepEqual(unknownWords('The dog sat on Lagos.', dict), []);
});

test('possessives are checked on the root word', () => {
  assert.deepEqual(unknownWords("The dog's ball.", new Set(['the', 'dog', 'ball'])), []);
});

test('the pronoun I is always accepted', () => {
  assert.deepEqual(unknownWords('I run fast.', dict), []);
});

test('PIN must be exactly four digits', () => {
  assert.equal(isValidPin('1234'), true);
  assert.equal(isValidPin('12a4'), false);
  assert.equal(isValidPin('123'), false);
});

test('PIN hashes verify and wrong PINs do not', async () => {
  const stored = await hashPin('4821');
  assert.notEqual(stored, '4821', 'PIN must not be stored in plain text');
  assert.equal(await verifyPin('4821', stored), true);
  assert.equal(await verifyPin('1111', stored), false);
  assert.equal(await verifyPin('anything', null), true, 'no PIN set means no check');
});
