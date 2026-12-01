// Seeded xorshift32. Same seed = same match, which makes tests repeatable.

export function createRng(seed = 1) {
  let s = seed >>> 0 || 0x9e3779b9;

  const next = () => {
    let x = s;
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    s = x >>> 0;
    return s;
  };

  const f = () => (next() >>> 8) / 16777216; // [0, 1)
  return {
    next,
    f,
    range: (lo, hi) => lo + (hi - lo) * f(),
    chance: (p) => f() < p,
  };
}
