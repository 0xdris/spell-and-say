// Dictionary check for words in a pupil's sentence.
// Source: the `word-list` package (MIT licence, about 274,000 English words),
// copied into src/content/dictionary.txt. Loaded on demand so the first screen
// opens quickly, and cached by the service worker after first use.
//
// Limit: a dictionary cannot know names or slang. Capitalised words mid-sentence
// are treated as names and skipped, so "Lagos" does not get flagged.

let loading = null;

export function loadDictionary() {
  if (!loading) {
    loading = import('../content/dictionary.txt?raw').then((mod) => {
      const words = mod.default
        .split('\n')
        .map((w) => w.trim().toLowerCase())
        .filter(Boolean);
      return new Set(words);
    });
  }
  return loading;
}

// Words that are valid English but may be missing from the list.
const ALWAYS_OK = new Set(['i']);

// Returns the words in the sentence that are not in the dictionary, without duplicates.
export function unknownWords(sentence, dictionary) {
  const unknown = [];
  for (const match of sentence.matchAll(/[A-Za-z']+/g)) {
    const raw = match[0];
    // A capital letter after the first word usually means a name.
    if (match.index > 0 && /^[A-Z]/.test(raw)) continue;
    const word = raw.toLowerCase().replace(/'s$/, '').replace(/'/g, '');
    if (!word || ALWAYS_OK.has(word) || dictionary.has(word)) continue;
    if (!unknown.includes(word)) unknown.push(word);
  }
  return unknown;
}
