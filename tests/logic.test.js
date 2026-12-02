import { test } from 'node:test';
import assert from 'node:assert/strict';
import { norm, isCorrect, mark, BASE } from '../js/logic.js';
import { BANK } from '../js/questions.js';
import { puzzleNumber, dailyGame, endlessGame, rng } from '../js/daily.js';
import { recordDaily, currentStreak } from '../js/store.js';

test('normalizes case, spaces and punctuation', () => {
  assert.equal(norm('Mexico City'), 'mexicocity');
  assert.equal(norm('Hip-Hop!'), 'hiphop');
});

test('accepts exact and alternate answers', () => {
  assert.deepEqual(isCorrect('mexicocity', ['mexicocity', 'cdmx']), { ok: true, close: false });
  assert.equal(isCorrect('cdmx', ['mexicocity', 'cdmx']).ok, true);
});

test('allows one typo only on answers of six or more letters', () => {
  assert.deepEqual(isCorrect('tanzana', ['tanzania']), { ok: true, close: true });
  assert.equal(isCorrect('nil', ['nile']).ok, false);
  assert.equal(isCorrect('mars', ['jupiter']).ok, false);
});

test('marks letters Wordle-style and reports length', () => {
  const r = mark('kyoto', ['tokyo']);
  assert.deepEqual(r.m, ['Y', 'Y', 'Y', 'Y', 'G']);
  assert.equal(r.hint, 'Right length, wrong word');
  assert.equal(mark('rio', ['canberra']).hint, 'Too short');
});

test('scores 10, 7, then 5 by guess count', () => {
  assert.deepEqual([1, 2, 3, 9].map(BASE), [10, 7, 5, 5]);
});

test('question bank is complete and normalized', () => {
  assert.equal(BANK.length, 6);
  for (const c of BANK) for (const tier of ['e', 'm', 'h']) {
    assert.ok(c[tier].length >= 2, `${c.t} ${tier} needs at least 2 questions`);
    for (const [prompt, answers, fact] of c[tier]) {
      assert.ok(prompt && fact, prompt);
      assert.ok(answers.length && answers.every(a => a === norm(a)), `answers not normalized: ${prompt}`);
    }
  }
});

test('puzzle numbers count from launch day in local time', () => {
  assert.equal(puzzleNumber(new Date(2026, 10, 30, 0, 1)), 1);
  assert.equal(puzzleNumber(new Date(2026, 10, 30, 23, 59)), 1);
  assert.equal(puzzleNumber(new Date(2026, 11, 2, 9)), 3);
  assert.equal(puzzleNumber(new Date(2027, 2, 15, 12)), 106); // across the DST change
});

test('daily game is the same for everyone on a day and different the next day', () => {
  const ids = n => dailyGame(n).flatMap(c => c.q.map(q => q.id));
  assert.deepEqual(ids(3), ids(3));
  assert.notDeepEqual(ids(3), ids(4));
  const today = ids(3), tomorrow = new Set(ids(4));
  assert.ok(today.filter(id => tomorrow.has(id)).length === 0, 'no question repeats on consecutive days');
});

test('daily game runs easy, easy, medium, medium, hard, hard', () => {
  for (const c of dailyGame(1)) assert.deepEqual(c.q.map(q => q.id[1]), ['e', 'e', 'm', 'm', 'h', 'h']);
});

test('endless game avoids the ids it is told to skip', () => {
  const skip = new Set(dailyGame(3).flatMap(c => c.q.map(q => q.id)));
  const ids = endlessGame(rng(42), skip).flatMap(c => c.q.map(q => q.id));
  assert.equal(ids.length, 36);
  assert.ok(ids.every(id => !skip.has(id)));
});

test('streaks continue on consecutive days and reset after a gap', () => {
  let s = { played: 0, streak: 0, maxStreak: 0, lastDay: 0, best: 0, history: [] };
  s = recordDaily(s, 3, 500); s = recordDaily(s, 4, 700);
  assert.equal(s.streak, 2); assert.equal(s.best, 700);
  assert.equal(recordDaily(s, 4, 900), s, 'same day only counts once');
  s = recordDaily(s, 7, 300);
  assert.equal(s.streak, 1); assert.equal(s.maxStreak, 2); assert.equal(s.played, 3);
  assert.equal(currentStreak(s, 8), 1);
  assert.equal(currentStreak(s, 9), 0);
});
