import {test} from 'node:test';
import assert from 'node:assert/strict';
import {norm,isCorrect,mark,BASE,pctAll,MAX} from '../js/logic.js';
import {CATEGORIES} from '../js/questions.js';

test('normalizes case, spaces and punctuation', () => {
  assert.equal(norm('Mexico City'), 'mexicocity');
  assert.equal(norm("Hip-Hop!"), 'hiphop');
});

test('accepts exact and alternate answers', () => {
  assert.deepEqual(isCorrect('mexicocity', ['mexicocity', 'cdmx']), {ok: true, close: false});
  assert.equal(isCorrect('cdmx', ['mexicocity', 'cdmx']).ok, true);
});

test('allows one typo only on answers of six or more letters', () => {
  assert.deepEqual(isCorrect('tanzana', ['tanzania']), {ok: true, close: true});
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

test('percentile stays between 1 and 99 and rises with score', () => {
  assert.ok(pctAll(0) >= 1 && pctAll(MAX) <= 99);
  assert.ok(pctAll(800) > pctAll(400));
});

test('every category has six questions with answers and a fact', () => {
  assert.equal(CATEGORIES.length, 6);
  for (const c of CATEGORIES) {
    assert.equal(c.q.length, 6, c.t);
    for (const [prompt, answers, fact] of c.q) {
      assert.ok(prompt && fact, prompt);
      assert.ok(answers.length && answers.every(a => a === norm(a)), `answers not normalized: ${prompt}`);
    }
  }
});
