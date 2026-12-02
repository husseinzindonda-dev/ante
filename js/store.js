// Saves progress, stats and settings in this browser. Fails quietly if storage is blocked.
const KEY = 'ante-v1';
const blank = () => ({
  seenHelp: false,
  settings: { muted: false, colorblind: false },
  stats: { played: 0, streak: 0, maxStreak: 0, lastDay: 0, best: 0, history: [] },
  daily: null, // { n, state } for today's game in progress or finished
});

export function load() {
  try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch (_) { return blank(); }
}
export function save(data) {
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {}
}

// Record a finished daily game once. Streak continues only if yesterday was played.
export function recordDaily(stats, n, score) {
  if (stats.history.some(h => h.n === n)) return stats;
  const streak = stats.lastDay === n - 1 ? stats.streak + 1 : 1;
  return {
    played: stats.played + 1,
    streak,
    maxStreak: Math.max(stats.maxStreak, streak),
    lastDay: n,
    best: Math.max(stats.best, score),
    history: [...stats.history, { n, score }].slice(-365),
  };
}
// A streak shown today is broken if the last finished day is older than yesterday.
export const currentStreak = (stats, today) => (stats.lastDay >= today - 1 ? stats.streak : 0);
