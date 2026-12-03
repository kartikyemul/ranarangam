// Match flow: countdown -> live -> round over. 3 rounds, first to 2 wins.
import { createWorld, stepWorld } from './sim.js';
import { COUNTDOWN, ROUND_TIME, ROUND_OVER_TIME, ROUNDS, WINS_NEEDED } from './constants.js';

export function createMatch(agents, seed = 1) {
  return {
    phase: 'countdown', // countdown | live | roundOver | matchOver
    phaseT: COUNTDOWN, // seconds left in countdown / roundOver
    scores: [0, 0],
    round: 1,
    timeLeft: ROUND_TIME,
    roundWinner: null,
    matchWinner: null,
    world: createWorld(agents, seed),
    agents,
    seed,
  };
}

export function updateMatch(m, dt, inputs) {
  let events = [];

  if (m.phase === 'countdown') {
    m.phaseT -= dt;
    if (m.phaseT <= 0) m.phase = 'live';
  } else if (m.phase === 'live') {
    events = stepWorld(m.world, dt, inputs);
    m.timeLeft -= dt;
    const [a, b] = m.world.fighters;
    if (a.hp <= 0 || b.hp <= 0) {
      endRound(m, a.hp > 0 ? 0 : b.hp > 0 ? 1 : null);
    } else if (m.timeLeft <= 0) {
      endRound(m, a.hp > b.hp ? 0 : b.hp > a.hp ? 1 : null); // timeout: more HP wins
    }
  } else if (m.phase === 'roundOver') {
    m.phaseT -= dt;
    if (m.phaseT <= 0) {
      const decided = m.scores.some((s) => s >= WINS_NEEDED) || m.round >= ROUNDS;
      if (decided) {
        m.matchWinner = m.scores[0] > m.scores[1] ? 0 : m.scores[1] > m.scores[0] ? 1 : null;
        m.phase = 'matchOver';
      } else {
        nextRound(m);
      }
    }
  }
  return events;
}

function endRound(m, winner) {
  if (winner !== null) m.scores[winner] += 1;
  m.roundWinner = winner;
  m.phase = 'roundOver';
  m.phaseT = ROUND_OVER_TIME;
}

function nextRound(m) {
  m.round += 1;
  m.timeLeft = ROUND_TIME;
  m.roundWinner = null;
  m.world = createWorld(m.agents, (m.seed + m.round * 7919) >>> 0);
  m.phase = 'countdown';
  m.phaseT = COUNTDOWN;
}
