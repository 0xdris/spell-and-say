import { test } from 'node:test';
import assert from 'node:assert/strict';
import { letterDiff, detectPattern, buildFeedback } from '../src/lib/feedback.js';

test('letterDiff flags the one letter that is out of place', () => {
  // 'recieve' vs 'receive': the longest matching run keeps the first e, so the
  // single 'e' that moved is flagged. Pointing at one letter is clearer for a child.
  const diff = letterDiff('recieve', 'receive');
  const wrong = diff.filter((d) => d.status === 'wrong').map((d) => d.char);
  assert.deepEqual(wrong, ['e']);
});

test('letterDiff on a correct word has no wrong letters', () => {
  assert.ok(letterDiff('cat', 'cat').every((d) => d.status === 'ok'));
});

test('detects a missing double letter', () => {
  assert.equal(detectPattern('dres', 'dress').id, 'double_missing');
});

test('detects an extra double letter', () => {
  assert.equal(detectPattern('dresss', 'dress').id, 'double_extra');
});

test('detects ie and ei swap', () => {
  assert.equal(detectPattern('recieve', 'receive').id, 'ie_ei');
});

test('detects missing silent e', () => {
  assert.equal(detectPattern('mak', 'make').id, 'silent_e');
});

test('detects ph written as f', () => {
  assert.equal(detectPattern('fone', 'phone').id, 'ph_f');
});

test('detects ance and ence swap', () => {
  assert.equal(detectPattern('independance', 'independence').id, 'ance_ence');
});

test('returns null when no pattern explains the mistake', () => {
  assert.equal(detectPattern('xyz', 'beautiful'), null);
});

test('a correct spelling gives no spelling message and no model sentence', () => {
  const r = buildFeedback({
    band: 'independent', word: 'believe', correctSpelling: 'believe', typed: 'believe',
    meaning: { correct: true }, sentence: { usesWord: true, tooShort: false, startsWithCapital: true, endsWithPunctuation: true },
    exampleSentence: 'I believe that honesty is important.',
  });
  assert.equal(r.correct, true);
  assert.equal(r.messages.length, 0);
  assert.equal(r.modelSentence, null, 'model sentence only after a wrong attempt');
});

test('a wrong spelling shows the model sentence and the letter diff', () => {
  const r = buildFeedback({
    band: 'independent', word: 'believe', correctSpelling: 'believe', typed: 'beleive',
    meaning: null, sentence: null, exampleSentence: 'I believe that honesty is important.',
  });
  assert.equal(r.correct, false);
  assert.equal(r.messages[0].kind, 'spelling');
  assert.equal(r.modelSentence, 'I believe that honesty is important.');
});

test('guided band gets one message at most', () => {
  const r = buildFeedback({
    band: 'guided', word: 'cat', correctSpelling: 'cat', typed: 'ct',
    meaning: null, sentence: { usesWord: false, tooShort: true, startsWithCapital: false, endsWithPunctuation: false },
    exampleSentence: 'The cat sat on the mat.',
  });
  assert.equal(r.messages.length, 1);
});

test('flexible band gets at most two messages', () => {
  const r = buildFeedback({
    band: 'flexible', word: 'drum', correctSpelling: 'drum', typed: 'drom',
    meaning: null, sentence: { usesWord: false, tooShort: true, startsWithCapital: false, endsWithPunctuation: false },
    exampleSentence: 'He plays the drum in the band.',
  });
  assert.equal(r.messages.length, 2);
});

test('sentence capital letter and full stop are checked after the word is used', () => {
  const r = buildFeedback({
    band: 'independent', word: 'dilemma', correctSpelling: 'dilemma', typed: 'dilemma',
    meaning: { correct: true },
    sentence: { usesWord: true, tooShort: false, startsWithCapital: false, endsWithPunctuation: false },
    exampleSentence: 'He faced a dilemma: study or play.',
  });
  assert.equal(r.messages.length, 2);
  assert.match(r.messages[0].text, /capital/);
});

test('unknown band throws', () => {
  assert.throws(() => buildFeedback({ band: 'nope', word: 'a', correctSpelling: 'a', typed: 'a' }));
});
