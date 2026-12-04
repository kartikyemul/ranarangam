// One place for the look: neon on midnight. Colors are [r, g, b].
export const C = {
  bg: [7, 7, 26],
  floor: [14, 14, 38],
  grid: [44, 44, 100],
  pillar: [24, 24, 60],
  you: [34, 227, 255],
  foe: [255, 61, 128],
  gold: [255, 209, 102],
  text: [232, 232, 255],
  dim: [140, 140, 190],
  white: [255, 255, 235],
};

// rgba string. a = alpha, k = brightness multiplier (for face shading).
export const rgba = (c, a = 1, k = 1) =>
  `rgba(${Math.min(255, c[0] * k) | 0},${Math.min(255, c[1] * k) | 0},${Math.min(255, c[2] * k) | 0},${a})`;

// 0 = player, 1 = bot
export const team = (i) => (i === 0 ? C.you : C.foe);
