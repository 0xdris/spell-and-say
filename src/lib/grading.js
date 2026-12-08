// Answer checking. Kept free of UI and network code so it can be tested alone.

function normalize(text) {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Spelling is exact after trimming and case-folding. We do not accept near
// misses: the brief asks for corrections, so a wrong letter must be shown back.
export function checkSpelling(typed, word) {
  return normalize(typed) === normalize(word);
}

// Meaning is matched against a teacher-approved list of accepted answers.
// Typed meanings are hard to grade freely, so v1 uses short, known phrasings.
export function checkMeaning(typed, acceptableMeanings) {
  const answer = normalize(typed);
  return acceptableMeanings.some((m) => normalize(m) === answer);
}

// Rule-based sentence check, used before any AI feedback.
// Why: it is free, instant and catches empty or copied answers. It does not judge
// grammar or meaning; that is what the AI feedback step is for.
// Allows common inflections (run -> runs, running, ran is NOT allowed: the brief
// wants the word itself used, so irregular forms are not guessed here).
export function checkSentence(sentence, word, { minWords = 5 } = {}) {
  const text = normalize(sentence);
  const words = text.split(' ').filter(Boolean);
  const base = escapeRegex(normalize(word));
  const last = base.slice(-1);
  // Doubled final consonant (stop -> stopping, stopped) is included so
  // common verb forms are not wrongly rejected.
  const pattern = new RegExp(`\\b${base}(s|es|ed|ing|${last}ed|${last}ing)?\\b`);
  const usesWord = pattern.test(text);
  const longEnough = words.length >= minWords;
  return {
    ok: usesWord && longEnough,
    usesWord,
    tooShort: !longEnough,
  };
}
