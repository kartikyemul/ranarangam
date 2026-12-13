import test from 'node:test';
import assert from 'node:assert/strict';
import { DIFFICULTIES, getDifficulty } from './difficulty.js';
import { createMatch, updateMatch, autoShop, readyUp } from './match.js';
import { createBot } from './bot.js';

const DT = 1 / 60;

test('skill goes up with difficulty', () => {
  const skills = DIFFICULTIES.map((d) => d.skill);
  assert.deepEqual(skills, [...skills].sort((a, b) => a - b));
});

test('unknown difficulty falls back to normal', () => {
  assert.equal(getDifficulty('nope').id, 'normal');
  assert.equal(getDifficulty('hard').id, 'hard');
});

test('a hard bot beats an easy bot more often than not', () => {
  let hardWins = 0;
  let easyWins = 0;
  for (let seed = 1; seed <= 12; seed++) {
    const m = createMatch([0, 0], seed);
    const hard = createBot(seed, getDifficulty('hard').skill);
    const easy = createBot(seed + 99, getDifficulty('easy').skill);
    for (let i = 0; i < 60 * 300 && m.phase !== 'matchOver'; i++) {
      if (m.phase === 'buy' && !m.ready) {
        autoShop(m, 0); // both sides shop, so the test is fair
        readyUp(m);
      }
      const [a, b] = m.world.fighters;
      updateMatch(m, DT, [hard.decide(a, b, DT), easy.decide(b, a, DT)]);
    }
    if (m.matchWinner === 0) hardWins++;
    if (m.matchWinner === 1) easyWins++;
  }
  assert.ok(hardWins > easyWins, `hard ${hardWins} vs easy ${easyWins}`);
});
