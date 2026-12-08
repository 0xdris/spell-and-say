// Encouragement and sound. Kept free of UI so the wording is easy to change.
// Why varied wording: the same line every time gets ignored by a child quickly.

export const CHEERS = [
  'Brilliant!',
  'You did it!',
  'Super spelling!',
  'Wow, you are clever!',
  'Star job!',
  'Amazing!',
  'That is spot on!',
];

// Gentle and specific. It never says "wrong" to a child.
export const TRY_AGAIN = [
  'Almost! Look at the highlighted letters.',
  'So close! Have one more go.',
  'Good try! Let us fix it together.',
];

export function pick(list, rand = Math.random) {
  return list[Math.floor(rand() * list.length)];
}

// Three short rising notes. Built with Web Audio so no sound files are needed.
// Fails silently if audio is blocked; the screen still works without sound.
export function chime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + i * 0.12;
      osc.frequency.value = freq;
      osc.connect(gain);
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0.2, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  } catch {
    // No audio support: the screen still gives feedback.
  }
}
