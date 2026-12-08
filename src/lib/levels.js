// Class bands decide how much help a pupil gets and who is expected to sit with them.
// Why bands and not per-class settings: the brief defines three behaviours
// (guided, flexible, independent), so one lookup keeps UI and feedback in step.

export const CLASSES = ['KG', 'P1', 'P2', 'P3', 'P4', 'P5', 'P6'];

export const BANDS = {
  guided: {
    classes: ['KG', 'P1'],
    // Parent sits with the child; app shows audio-first prompts and no typed sentences.
    parentHelp: true,
    sentenceStep: false,
    meaningStep: false,
    typedAnswers: true,
  },
  flexible: {
    classes: ['P2', 'P3'],
    parentHelp: false,
    sentenceStep: false,
    meaningStep: false,
    typedAnswers: true,
  },
  independent: {
    classes: ['P4', 'P5', 'P6'],
    parentHelp: false,
    // Brief: P3 to P6 must also use the word in a sentence and know its meaning.
    // P3 is in the flexible band but the brief groups it with P4 to P6 for the
    // sentence and meaning steps, so those flags are enabled from P3 upward.
    sentenceStep: true,
    meaningStep: true,
    typedAnswers: true,
  },
};

// Brief: P3 to P6 get the sentence and meaning steps. P3 sits in the flexible
// band for pacing, so we override its two flags here rather than moving it.
const P3_OVERRIDE = { sentenceStep: true, meaningStep: true };

export function bandFor(classCode) {
  for (const [name, band] of Object.entries(BANDS)) {
    if (band.classes.includes(classCode)) {
      return classCode === 'P3' ? { name, ...band, ...P3_OVERRIDE } : { name, ...band };
    }
  }
  throw new Error(`Unknown class: ${classCode}`);
}
