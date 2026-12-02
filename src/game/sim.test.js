import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, stepWorld, emptyInput } from './sim.js';
import { ARENA_HALF, MAX_HP } from './constants.js';

const DT = 1 / 60;

// clear line of sight along y = 2 (between the centre pillar and the side ones)
function duel() {
  const w = createWorld([0, 2], 1);
  w.fighters[0].pos = { x: -4, y: 2 };
  w.fighters[1].pos = { x: 4, y: 2 };
  return w;
}

const shooterAt = (target) => ({ ...emptyInput(), aim: target, fire: true });

test('shooting damages the target', () => {
  const w = duel();
  for (let i = 0; i < 30; i++) stepWorld(w, DT, [shooterAt(w.fighters[1].pos), emptyInput()]);
  assert.ok(w.fighters[1].hp < MAX_HP);
});

test('centre pillar blocks bullets', () => {
  const w = createWorld([0, 2], 1);
  w.fighters[0].pos = { x: -4, y: 0 };
  w.fighters[1].pos = { x: 4, y: 0 };
  for (let i = 0; i < 60; i++) stepWorld(w, DT, [shooterAt(w.fighters[1].pos), emptyInput()]);
  assert.equal(w.fighters[1].hp, MAX_HP);
});

test('fighters stay inside the arena', () => {
  const w = duel();
  const run = { ...emptyInput(), move: { x: -1, y: -1 } };
  for (let i = 0; i < 600; i++) stepWorld(w, DT, [run, emptyInput()]);
  const p = w.fighters[0].pos;
  assert.ok(Math.abs(p.x) <= ARENA_HALF && Math.abs(p.y) <= ARENA_HALF);
});

test('hp never goes below zero', () => {
  const w = duel();
  for (let i = 0; i < 300; i++) stepWorld(w, DT, [shooterAt(w.fighters[1].pos), emptyInput()]);
  assert.equal(w.fighters[1].hp, 0);
});
