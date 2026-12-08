// Text-to-speech using the browser's built-in voice. Works on Android and iPhone
// without a paid service. Falls back to silence if the browser has no speech
// support, so the rest of the app still works.
export function speak(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-NG';
  utterance.rate = 0.8; // slower than default, which helps young listeners
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
