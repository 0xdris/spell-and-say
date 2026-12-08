// Daily streak. Counts consecutive local calendar days with at least one
// practice session. Dates are stored as YYYY-MM-DD in the device's local time,
// so a pupil in Lagos is not penalised for practising at 11pm.

export function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// days: array of YYYY-MM-DD strings, any order, may contain duplicates.
export function currentStreak(days, today = dayKey()) {
  const set = new Set(days);
  if (set.size === 0) return 0;
  // Start from today if practised today, otherwise from yesterday, so a streak
  // is not lost until the day actually passes without practice.
  const cursor = new Date(today + 'T00:00:00');
  if (!set.has(today)) cursor.setDate(cursor.getDate() - 1);
  let count = 0;
  while (set.has(dayKey(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

// Badges at milestones. Kept few and simple so they encourage without pressure.
export const BADGE_LEVELS = [3, 7, 14, 30];

export function badgeFor(streak) {
  const earned = BADGE_LEVELS.filter((n) => streak >= n);
  return earned.length ? earned[earned.length - 1] : null;
}

// Longest run of consecutive practice days ever, used to unlock stickers so a
// child who once had a 7-day streak keeps those stickers after a missed day.
export function longestStreak(days) {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let prev = null;
  for (const d of sorted) {
    const cur = new Date(d + 'T00:00:00');
    run = prev && Math.round((cur - prev) / 86400000) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = cur;
  }
  return best;
}
