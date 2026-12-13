// Match flow: countdown -> live -> round over -> buy phase -> next round.
// 3 rounds max, first to 2 wins. No buy phase after the deciding round.
import { createWorld, stepWorld } from './sim.js';
import { createRng } from './rng.js';
import { COUNTDOWN, ROUND_TIME, ROUND_OVER_TIME, ROUNDS, WINS_NEEDED } from './constants.js';
import { PERKS, BUY_TIME, CREDITS, buildMods, perkById } from './perks.js';

export function createMatch(agents, seed = 1) {
  return {
    phase: 'countdown', // countdown | live | roundOver | buy | matchOver
    phaseT: COUNTDOWN, // seconds left in countdown / roundOver / buy
    scores: [0, 0],
    round: 1,
    timeLeft: ROUND_TIME,
    roundWinner: null,
    matchWinner: null,
    credits: [0, 0],
    owned: [[], []], // perk ids bought so far, per side
    ready: false, // player pressed READY in the buy phase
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
        enterBuy(m);
      }
    }
  } else if (m.phase === 'buy') {
    m.phaseT -= dt;
    if (m.ready || m.phaseT <= 0) nextRound(m);
  }
  return events;
}

// Player (side 0) buys a perk. Returns true if it worked.
export function buyPerk(m, side, id) {
  const perk = perkById(id);
  if (m.phase !== 'buy' || !perk) return false;
  if (m.owned[side].includes(id) || m.credits[side] < perk.cost) return false;
  m.credits[side] -= perk.cost;
  m.owned[side].push(id);
  return true;
}

export function readyUp(m) {
  if (m.phase === 'buy') m.ready = true;
}

function endRound(m, winner) {
  m.credits[0] += CREDITS.base;
  m.credits[1] += CREDITS.base;
  if (winner !== null) {
    m.scores[winner] += 1;
    m.credits[winner] += CREDITS.winBonus;
  }
  m.roundWinner = winner;
  m.phase = 'roundOver';
  m.phaseT = ROUND_OVER_TIME;
}

function enterBuy(m) {
  m.phase = 'buy';
  m.phaseT = BUY_TIME;
  m.ready = false;
  autoShop(m, 1); // the bot shops right away
}

// Grabs whatever the side can afford, in a random order. The bot uses it; tests use it for side 0 too.
export function autoShop(m, side) {
  const rng = createRng((m.seed ^ Math.imul(m.round * 2 + side, 2654435761)) >>> 0);
  const order = [...PERKS].sort(() => rng.f() - 0.5);
  for (const p of order) buyPerk(m, side, p.id);
}

function nextRound(m) {
  m.round += 1;
  m.timeLeft = ROUND_TIME;
  m.roundWinner = null;
  m.ready = false;
  const mods = [buildMods(m.owned[0]), buildMods(m.owned[1])];
  m.world = createWorld(m.agents, (m.seed + m.round * 7919) >>> 0, mods);
  m.phase = 'countdown';
  m.phaseT = COUNTDOWN;
}
