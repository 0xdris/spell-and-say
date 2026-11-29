// Star Forest areas, sticker unlocks and mastery counts. Pure functions so the
// rules can be tested directly.
//
// Why weekly areas: a new area each week gives children a reason to come back
// without needing daily pressure. Area i opens i weeks after the pupil joined.

import { AVATARS } from './avatars.js';

export const DAY_MS = 24 * 60 * 60 * 1000;
export const WEEK_MS = 7 * DAY_MS;

export const AREAS = [
  { id: 'riverbank', name: 'Riverbank', glyph: '🏞️' },
  { id: 'savannah', name: 'Savannah', glyph: '🌾' },
  { id: 'forest', name: 'Forest', glyph: '🌳' },
  { id: 'ocean', name: 'Ocean', glyph: '🌊' },
  { id: 'mountain', name: 'Mountain', glyph: '⛰️' },
  { id: 'desert', name: 'Desert', glyph: '🏜️' },
  { id: 'city', name: 'City', glyph: '🏙️' },
  { id: 'sky', name: 'Sky', glyph: '☁️' },
];

// Area at index i opens at createdAt + i weeks. The first area is open on day one.
export function areaStatus(createdAt, now = Date.now()) {
  const weeksPassed = Math.floor((now - createdAt) / WEEK_MS);
  return AREAS.map((area, i) => {
    const opensAt = createdAt + i * WEEK_MS;
    const unlocked = i <= weeksPassed;
    return {
      ...area,
      unlocked,
      // Whole days until opening, rounded up so a child never sees "0 days" while still locked.
      daysUntilOpen: unlocked ? 0 : Math.ceil((opensAt - now) / DAY_MS),
    };
  });
}

// One sticker per streak day, up to the number of animals. Day N unlocks sticker N.
export function stickerStatus(longestStreak) {
  return AVATARS.map((avatar, i) => ({
    ...avatar,
    unlockDay: i + 1,
    unlocked: longestStreak >= i + 1,
  }));
}

// Mastered: box 3 or higher, meaning remembered across several days.
// Needs practice: missed at least once and not yet mastered.
export function masteryCounts(cards) {
  let mastered = 0;
  const needsPractice = [];
  for (const card of Object.values(cards)) {
    if (card.box >= 3) mastered++;
    else if (card.misses > 0) needsPractice.push(card.wordId);
  }
  return { mastered, needsPractice };
}
