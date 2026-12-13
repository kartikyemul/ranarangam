import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyStats, recordMatch, loadStats } from './stats.js';

test('a win adds to wins, streak and rounds', () => {
  const s = recordMatch(emptyStats(), { winner: 0, scores: [2, 1] });
  assert.equal(s.played, 1);
  assert.equal(s.wins, 1);
  assert.equal(s.streak, 1);
  assert.equal(s.roundsWon, 2);
  assert.equal(s.roundsLost, 1);
});

test('a loss resets the streak but keeps the best one', () => {
  let s = emptyStats();
  s = recordMatch(s, { winner: 0, scores: [2, 0] });
  s = recordMatch(s, { winner: 0, scores: [2, 0] });
  s = recordMatch(s, { winner: 1, scores: [0, 2] });
  assert.equal(s.streak, 0);
  assert.equal(s.bestStreak, 2);
  assert.equal(s.losses, 1);
});

test('a draw only counts as a draw', () => {
  const s = recordMatch(emptyStats(), { winner: null, scores: [1, 1] });
  assert.equal(s.draws, 1);
  assert.equal(s.wins + s.losses, 0);
});

test('recordMatch does not change the old object', () => {
  const old = emptyStats();
  recordMatch(old, { winner: 0, scores: [2, 0] });
  assert.equal(old.played, 0);
});

test('loadStats gives empty stats when storage is missing', () => {
  assert.deepEqual(loadStats(), emptyStats());
});
