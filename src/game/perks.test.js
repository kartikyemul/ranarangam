import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, stepWorld, emptyInput } from './sim.js';
import { createMatch, updateMatch, buyPerk, readyUp } from './match.js';
import { buildMods, BUY_TIME, CREDITS } from './perks.js';
import { ROUND_OVER_TIME } from './constants.js';

const DT = 1 / 60;
const idle = () => [emptyInput(), emptyInput()];

function endRoundOne(winner = 0) {
  const m = createMatch([0, 2], 5);
  m.phase = 'live';
  m.world.fighters[1 - winner].hp = 0;
  updateMatch(m, DT, idle());
  return m;
}

test('heavy rounds hit harder', () => {
  const w = createWorld([0, 2], 1, [buildMods(['dmg']), buildMods([])]);
  w.fighters[0].pos = { x: -4, y: 2 };
  w.fighters[1].pos = { x: 4, y: 2 };
  const shooter = { ...emptyInput(), aim: { x: 4, y: 2 }, fire: true };
  for (let i = 0; i < 60 && w.fighters[1].hp === 100; i++) stepWorld(w, DT, [shooter, emptyInput()]);
  assert.equal(w.fighters[1].hp, 75);
});

test('plated vest raises max hp', () => {
  const w = createWorld([0, 2], 1, [buildMods(['hp']), buildMods([])]);
  assert.equal(w.fighters[0].maxHp, 130);
  assert.equal(w.fighters[0].hp, 130);
  assert.equal(w.fighters[1].maxHp, 100);
});

test('ability core starts ready and cools down faster', () => {
  const w = createWorld([2, 0], 1, [buildMods(['cool']), buildMods([])]);
  assert.equal(w.fighters[0].abilityCd, 0);
  stepWorld(w, DT, [{ ...emptyInput(), aim: { x: 4, y: 0 }, ability: true }, emptyInput()]);
  assert.ok(Math.abs(w.fighters[0].abilityCd - 7) < 0.1); // slow zone 10s * 0.7
});

test('quick boots cover more ground', () => {
  const run = (ids) => {
    const w = createWorld([0, 2], 1, [buildMods(ids), buildMods([])]);
    w.fighters[0].pos = { x: -10, y: 8 };
    for (let i = 0; i < 20; i++) stepWorld(w, DT, [{ ...emptyInput(), move: { x: 1, y: 0 } }, emptyInput()]);
    return w.fighters[0].pos.x;
  };
  assert.ok(run(['speed']) > run([]));
});

test('round end pays credits, winner gets a bonus', () => {
  const m = endRoundOne(0);
  assert.deepEqual(m.credits, [CREDITS.base + CREDITS.winBonus, CREDITS.base]);
});

test('buy phase opens after a non-final round', () => {
  const m = endRoundOne(0);
  updateMatch(m, ROUND_OVER_TIME + 0.1, idle());
  assert.equal(m.phase, 'buy');
  assert.ok(m.owned[1].length >= 1, 'bot should shop with 300 credits');
});

test('buying spends credits and cannot repeat or overspend', () => {
  const m = endRoundOne(0); // player has 400
  updateMatch(m, ROUND_OVER_TIME + 0.1, idle());
  assert.equal(buyPerk(m, 0, 'dmg'), true);
  assert.equal(m.credits[0], 50);
  assert.equal(buyPerk(m, 0, 'dmg'), false); // already owned
  assert.equal(buyPerk(m, 0, 'hp'), false); // cannot afford
});

test('cannot buy outside the buy phase', () => {
  const m = createMatch([0, 2], 1);
  m.credits[0] = 999;
  assert.equal(buyPerk(m, 0, 'dmg'), false);
});

test('ready skips the timer and perks carry into the next round', () => {
  const m = endRoundOne(0);
  updateMatch(m, ROUND_OVER_TIME + 0.1, idle());
  buyPerk(m, 0, 'dmg');
  readyUp(m);
  updateMatch(m, DT, idle());
  assert.equal(m.phase, 'countdown');
  assert.equal(m.round, 2);
  assert.equal(m.world.fighters[0].mods.dmg, 1.25);
});

test('buy phase ends by itself when the timer runs out', () => {
  const m = endRoundOne(0);
  updateMatch(m, ROUND_OVER_TIME + 0.1, idle());
  updateMatch(m, BUY_TIME + 0.1, idle());
  assert.equal(m.phase, 'countdown');
});

test('no buy phase after the deciding round', () => {
  const m = createMatch([0, 2], 1);
  m.scores = [1, 0];
  m.round = 2;
  m.phase = 'live';
  m.world.fighters[1].hp = 0;
  updateMatch(m, DT, idle());
  updateMatch(m, ROUND_OVER_TIME + 0.1, idle());
  assert.equal(m.phase, 'matchOver');
});
