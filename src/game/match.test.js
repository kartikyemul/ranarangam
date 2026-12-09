import test from 'node:test';
import assert from 'node:assert/strict';
import { createMatch, updateMatch } from './match.js';
import { createBot } from './bot.js';
import { emptyInput } from './sim.js';
import { COUNTDOWN, ROUNDS, ROUND_OVER_TIME } from './constants.js';

const DT = 1 / 60;
const idle = () => [emptyInput(), emptyInput()];

function playBots(seed) {
  const m = createMatch([0, 3], seed);
  const b0 = createBot(seed ^ 0xa5a5, 0.7);
  const b1 = createBot(seed ^ 0x5a5a, 0.7);
  for (let i = 0; i < 60 * 300 && m.phase !== 'matchOver'; i++) {
    const [f0, f1] = m.world.fighters;
    updateMatch(m, DT, [b0.decide(f0, f1, DT), b1.decide(f1, f0, DT)]);
  }
  return m;
}

test('bot vs bot always finishes within 3 rounds', () => {
  for (const seed of [1, 2, 3, 42]) {
    const m = playBots(seed);
    assert.equal(m.phase, 'matchOver', `seed ${seed} did not finish`);
    assert.ok(m.round <= ROUNDS);
  }
});

test('same seed gives the same result', () => {
  const a = playBots(9);
  const b = playBots(9);
  assert.deepEqual(a.scores, b.scores);
  assert.equal(a.round, b.round);
});

test('match ends once someone has 2 wins', () => {
  const m = createMatch([0, 2], 1);
  m.scores = [1, 0];
  m.phase = 'live';
  m.world.fighters[1].hp = 0;
  updateMatch(m, DT, idle());
  assert.deepEqual(m.scores, [2, 0]);
  updateMatch(m, ROUND_OVER_TIME + 0.1, idle());
  assert.equal(m.phase, 'matchOver');
  assert.equal(m.matchWinner, 0);
});

test('timeout goes to the fighter with more hp', () => {
  const m = createMatch([0, 2], 1);
  m.phase = 'live';
  m.timeLeft = 0.01;
  m.world.fighters[0].hp = 40;
  updateMatch(m, DT, idle());
  assert.deepEqual(m.scores, [0, 1]);
});

test('equal hp on timeout is a draw round', () => {
  const m = createMatch([0, 2], 1);
  m.phase = 'live';
  m.timeLeft = 0.01;
  updateMatch(m, DT, idle());
  assert.deepEqual(m.scores, [0, 0]);
  assert.equal(m.roundWinner, null);
});

test('countdown turns into live', () => {
  const m = createMatch([0, 2], 1);
  updateMatch(m, COUNTDOWN + 0.1, idle());
  assert.equal(m.phase, 'live');
});
