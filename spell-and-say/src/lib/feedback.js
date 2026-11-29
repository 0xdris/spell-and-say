// Rules-based feedback. No model is called, so there is no per-request cost.
// Why rules: every message can be traced to a rule we wrote and tested, and
// feedback is available offline.

import tipsData from '../content/tips.json' with { type: 'json' };
import { BANDS } from './levels.js';

// How many messages a pupil sees per attempt, by band. Keeps younger pupils
// from being overwhelmed; independent pupils get the full list.
const MAX_MESSAGES = { guided: 1, flexible: 2, independent: Infinity };

// Longest-common-subsequence diff of typed vs correct, letter by letter.
// Returns one entry per letter of the correct word, marked 'ok' or 'wrong',
// plus any extra typed letters marked 'extra'. The UI uses this to highlight
// exactly where the spelling went wrong.
export function letterDiff(typed, correct) {
  const a = typed.toLowerCase();
  const b = correct.toLowerCase();
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  // Walk back to find which correct letters were matched.
  const matched = new Array(m).fill(false);
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      matched[j - 1] = true;
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  return b.split('').map((ch, k) => ({ char: ch, status: matched[k] ? 'ok' : 'wrong' }));
}

// Finds the first error pattern that explains the mistake. Returns the tip
// entry or null. Rules are checked in order, so the most specific one wins.
export function detectPattern(typed, correct) {
  const t = typed.trim().toLowerCase();
  const c = correct.trim().toLowerCase();
  // Collapsing the first doubled letter shows whether one word is the other
  // with a double letter added or removed. Counting doubles does not work:
  // 'dresss' and 'dress' both contain exactly one double run.
  const collapse = (s) => s.replace(/(.)\1/, '$1');
  const hasDouble = (s) => /(.)\1/.test(s);

  const rules = {
    double_missing: () => hasDouble(c) && collapse(c) === t,
    double_extra: () => hasDouble(t) && collapse(t) === c,
    ie_ei: () => t.replace(/ie/g, 'ei') === c || t.replace(/ei/g, 'ie') === c,
    silent_e: () => c.endsWith('e') && !t.endsWith('e') && t + 'e' === c,
    ph_f: () => c.replace(/ph/g, 'f') === t,
    ance_ence: () => t.replace(/ance/g, 'ence') === c || t.replace(/ence/g, 'ance') === c,
  };

  for (const pattern of tipsData.patterns) {
    if (rules[pattern.id] && rules[pattern.id]()) return pattern;
  }
  return null;
}

// Builds the messages a pupil sees after one attempt.
// Only wrong answers get a model sentence, per the design decision.
//
// input: {
//   band, word, correctSpelling, typed,
//   meaning: { correct: bool, expected: string } | null,
//   sentence: { usesWord, tooShort, startsWithCapital, endsWithPunctuation } | null,
//   exampleSentence
// }
export function buildFeedback(input) {
  const { band, word, correctSpelling, typed, meaning, sentence, exampleSentence, unknown = [] } = input;
  const rules = BANDS[band];
  if (!rules) throw new Error(`Unknown band: ${band}`);

  const messages = [];
  const spellingWrong = typed.trim().toLowerCase() !== correctSpelling.toLowerCase();

  if (spellingWrong) {
    const pattern = detectPattern(typed, correctSpelling);
    const isGuided = band === 'guided';
    messages.push({
      kind: 'spelling',
      letters: letterDiff(typed, correctSpelling),
      tip: pattern ? (isGuided ? pattern.tipKg : pattern.tip) : null,
    });
  }

  if (meaning && !meaning.correct) {
    messages.push({ kind: 'meaning', expected: meaning.expected });
  }

  if (sentence) {
    if (!sentence.usesWord) messages.push({ kind: 'sentence', text: `Use the word "${word}" in your sentence.` });
    if (sentence.tooShort) messages.push({ kind: 'sentence', text: 'Make your sentence at least five words long.' });
    if (sentence.usesWord && !sentence.startsWithCapital) {
      messages.push({ kind: 'sentence', text: 'Start your sentence with a capital letter.' });
    }
    for (const w of unknown) {
      messages.push({ kind: 'sentence', text: `Check the spelling of "${w}".` });
    }
    if (sentence.usesWord && !sentence.endsWithPunctuation) {
      messages.push({ kind: 'sentence', text: 'End your sentence with a full stop, question mark or exclamation mark.' });
    }
  }

  const anyWrong =
    spellingWrong ||
    Boolean(meaning && !meaning.correct) ||
    unknown.length > 0 ||
    Boolean(sentence && (!sentence.usesWord || sentence.tooShort || !sentence.startsWithCapital || !sentence.endsWithPunctuation));

  // Keep the most important message first, then cap by band.
  const limited = messages.slice(0, MAX_MESSAGES[band]);

  return {
    messages: limited,
    // Model sentence is shown only after a wrong attempt, and only if the word has one.
    modelSentence: anyWrong && exampleSentence ? exampleSentence : null,
    correct: !anyWrong,
  };
}
