// Picks the questions for a game. Pure functions, so they can be tested with Node.
import { BANK } from './questions.js';

// Puzzle #1 is launch day. Everyone on the same calendar date gets the same puzzle.
export const LAUNCH = [2026, 11, 30]; // year, month (1-12), day

const dayStamp = (y, m, d) => Date.UTC(y, m - 1, d) / 86400000;
export const puzzleNumber = (date = new Date()) =>
  dayStamp(date.getFullYear(), date.getMonth() + 1, date.getDate()) - dayStamp(...LAUNCH) + 1;

// Small seeded random generator (mulberry32) so a given seed always gives the same order.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(arr, rand) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const TIERS = ['e', 'e', 'm', 'm', 'h', 'h'];
const toQ = (ci, tier, i) => { const [p, a, f] = BANK[ci][tier][i]; return { id: `${ci}${tier}${i}`, p, a, f }; };
const cat = (ci, q) => { const { t, s, c, k } = BANK[ci]; return { t, s, c, k, q }; };

// Daily: each tier is shuffled once with a fixed seed, then walked two at a time,
// so consecutive days don't repeat until the tier runs out.
export function dailyGame(n) {
  return BANK.map((_, ci) => cat(ci, TIERS.map((tier, slot) => {
    const order = shuffle([...BANK[ci][tier].keys()], rng(1000 + ci * 10 + tier.charCodeAt(0)));
    const pick = order[(2 * (n - 1) + (slot % 2)) % order.length];
    return toQ(ci, tier, pick);
  })));
}

// Endless: random picks, skipping any ids passed in (today's daily) while enough remain.
export function endlessGame(rand = Math.random, skip = new Set()) {
  return BANK.map((_, ci) => cat(ci, ['e', 'm', 'h'].flatMap(tier => {
    const all = [...BANK[ci][tier].keys()];
    const fresh = all.filter(i => !skip.has(`${ci}${tier}${i}`));
    const pool = fresh.length >= 2 ? fresh : all;
    return shuffle(pool, rand).slice(0, 2).map(i => toQ(ci, tier, i));
  })));
}
