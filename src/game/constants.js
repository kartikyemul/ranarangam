// Every tuning number lives here so balancing is one-file work.

export const ARENA_HALF = 14;
export const FIGHTER_R = 0.6;
export const MAX_HP = 100;
export const MOVE_SPEED = 6;

export const BULLET_SPEED = 24;
export const BULLET_DMG = 20;
export const BULLET_LIFE = 1.2;
export const FIRE_CD = 0.3;

export const DASH_TIME = 0.18;
export const DASH_SPEED = 22;
export const SLOW_FACTOR = 0.45;
export const ZONE_R = 3;
export const ZONE_LIFE = 5;
export const WALL_LIFE = 4;
export const WALL_HALF_LEN = 2.2;
export const FLASH_RANGE = 11;
export const FLASH_TIME = 2;

export const ROUNDS = 3;
export const WINS_NEEDED = 2;
export const COUNTDOWN = 3;
export const ROUND_TIME = 40;
export const ROUND_OVER_TIME = 2.8;

// Static cover, mirrored so neither side is favoured.
export const PILLARS = [
  { x: 0, y: 0, r: 1.6 },
  { x: -5, y: -5, r: 1.1 },
  { x: 5, y: 5, r: 1.1 },
  { x: -5, y: 5, r: 1.1 },
  { x: 5, y: -5, r: 1.1 },
  { x: 0, y: -9, r: 1.0 },
  { x: 0, y: 9, r: 1.0 },
];

export const SPAWNS = [
  { x: -11, y: 0 },
  { x: 11, y: 0 },
];
