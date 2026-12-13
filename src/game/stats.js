// Lifetime stats, saved in the browser (localStorage). The math is pure so it is easy to test.
const KEY = 'rr_stats_v1';

export const emptyStats = () => ({
  played: 0, wins: 0, losses: 0, draws: 0,
  streak: 0, bestStreak: 0, roundsWon: 0, roundsLost: 0,
});

// winner: 0 = you, 1 = bot, null = draw. scores = [yourRounds, botRounds]
export function recordMatch(stats, { winner, scores }) {
  const n = { ...stats };
  n.played += 1;
  n.roundsWon += scores[0];
  n.roundsLost += scores[1];
  if (winner === 0) {
    n.wins += 1;
    n.streak += 1;
    n.bestStreak = Math.max(n.bestStreak, n.streak);
  } else if (winner === 1) {
    n.losses += 1;
    n.streak = 0;
  } else {
    n.draws += 1;
  }
  return n;
}

export function loadStats() {
  const base = emptyStats();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    for (const k of Object.keys(base)) if (Number.isFinite(raw[k]) && raw[k] >= 0) base[k] = raw[k];
  } catch {
    /* no storage or bad data - start fresh */
  }
  return base;
}

export function saveStats(stats) {
  try {
    localStorage.setItem(KEY, JSON.stringify(stats));
  } catch {
    /* ignore */
  }
}
