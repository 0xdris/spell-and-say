// Animal avatars replace pupil photos. Emoji are a placeholder until the
// illustrated set is drawn; the ids are what gets stored, so the art can change
// without a data migration.
export const AVATARS = [
  { id: 'lion', label: 'Lion', glyph: '🦁' },
  { id: 'owl', label: 'Owl', glyph: '🦉' },
  { id: 'giraffe', label: 'Giraffe', glyph: '🦒' },
  { id: 'elephant', label: 'Elephant', glyph: '🐘' },
  { id: 'zebra', label: 'Zebra', glyph: '🦓' },
  { id: 'monkey', label: 'Monkey', glyph: '🐵' },
  { id: 'tiger', label: 'Tiger', glyph: '🐯' },
  { id: 'panda', label: 'Panda', glyph: '🐼' },
  { id: 'rabbit', label: 'Rabbit', glyph: '🐰' },
  { id: 'fox', label: 'Fox', glyph: '🦊' },
  { id: 'koala', label: 'Koala', glyph: '🐨' },
  { id: 'penguin', label: 'Penguin', glyph: '🐧' },
  { id: 'dolphin', label: 'Dolphin', glyph: '🐬' },
  { id: 'turtle', label: 'Turtle', glyph: '🐢' },
  { id: 'hippo', label: 'Hippo', glyph: '🦛' },
  { id: 'frog', label: 'Frog', glyph: '🐸' },
  { id: 'hedgehog', label: 'Hedgehog', glyph: '🦔' },
  { id: 'eagle', label: 'Eagle', glyph: '🦅' },
  { id: 'horse', label: 'Horse', glyph: '🐴' },
  { id: 'bear', label: 'Bear', glyph: '🐻' },
];

export function avatarById(id) {
  const avatar = AVATARS.find((a) => a.id === id);
  if (!avatar) throw new Error(`Unknown avatar: ${id}`);
  return avatar;
}
