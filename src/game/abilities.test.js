import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld, stepWorld, emptyInput } from './sim.js';
import { MAX_HP } from './constants.js';

const DT = 1 / 60;
// agent indexes: 0 veera(dash) 1 maya(flash) 2 kaal(slow) 3 dhaal(wall)

function world(a, b) {
  const w = createWorld([a, b], 3);
  w.fighters[0].pos = { x: -4, y: 2 };
  w.fighters[1].pos = { x: 4, y: 2 };
  w.fighters[0].abilityCd = 0;
  w.fighters[1].abilityCd = 0;
  return w;
}
const cast = (w, inp) => stepWorld(w, DT, [{ ...emptyInput(), ...inp, ability: true }, emptyInput()]);

test('dash covers more ground than walking', () => {
  const w = world(0, 1);
  const start = w.fighters[0].pos.x;
  const inp = { move: { x: 1, y: 0 }, aim: { x: 4, y: 2 } };
  cast(w, inp);
  for (let i = 0; i < 12; i++) stepWorld(w, DT, [{ ...emptyInput(), ...inp }, emptyInput()]);
  assert.ok(w.fighters[0].pos.x - start > 2.5);
  assert.ok(w.fighters[0].abilityCd > 0);
});

test('flash blinds a foe in front', () => {
  const w = world(1, 0);
  cast(w, { aim: { x: 4, y: 2 } });
  assert.ok(w.fighters[1].blind > 0);
});

test('flash misses when facing away', () => {
  const w = world(1, 0);
  cast(w, { aim: { x: -12, y: 2 } });
  assert.equal(w.fighters[1].blind, 0);
});

test('slow zone slows the enemy but not the caster', () => {
  const w = world(2, 0);
  cast(w, { aim: { x: 4, y: 2 } });
  assert.equal(w.zones.length, 1);
  const foe0 = { ...w.fighters[1].pos };
  const me0 = { ...w.fighters[0].pos };
  const walk = { ...emptyInput(), move: { x: 0, y: 1 } };
  stepWorld(w, DT, [walk, walk]);
  const foeMoved = Math.hypot(w.fighters[1].pos.x - foe0.x, w.fighters[1].pos.y - foe0.y);
  const meMoved = Math.hypot(w.fighters[0].pos.x - me0.x, w.fighters[0].pos.y - me0.y);
  assert.ok(foeMoved < meMoved * 0.6);
});

test('wall blocks incoming fire', () => {
  const w = world(3, 0);
  cast(w, { aim: { x: 4, y: 2 } });
  assert.equal(w.walls.length, 1);
  const shooter = { ...emptyInput(), aim: w.fighters[0].pos, fire: true };
  for (let i = 0; i < 60; i++) stepWorld(w, DT, [emptyInput(), shooter]);
  assert.equal(w.fighters[0].hp, MAX_HP);
});

test('cooldown stops instant recasts', () => {
  const w = world(2, 0);
  cast(w, { aim: { x: 4, y: 2 } });
  cast(w, { aim: { x: 4, y: 2 } });
  assert.equal(w.zones.length, 1);
});
