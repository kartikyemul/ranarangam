// Tiny 2D vector helpers. Vectors are plain { x, y } objects.
// x = east, y = "south" on the ground plane (y becomes world z when drawing).

export const v = (x = 0, y = 0) => ({ x, y });
export const add = (a, b) => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a, k) => ({ x: a.x * k, y: a.y * k });
export const dot = (a, b) => a.x * b.x + a.y * b.y;
export const len = (a) => Math.hypot(a.x, a.y);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angle = (a) => Math.atan2(a.y, a.x);
export const fromAngle = (r) => ({ x: Math.cos(r), y: Math.sin(r) });
export const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function norm(a) {
  const l = len(a);
  return l > 1e-6 ? { x: a.x / l, y: a.y / l } : { x: 0, y: 0 };
}

export function clampLen(a, max) {
  const l = len(a);
  return l > max && l > 1e-6 ? { x: (a.x / l) * max, y: (a.y / l) * max } : a;
}

// Shortest distance from point p to the segment a-b.
export function distPointSegment(p, a, b) {
  const ab = sub(b, a);
  const l2 = dot(ab, ab);
  if (l2 < 1e-9) return dist(p, a);
  const t = clamp(dot(sub(p, a), ab) / l2, 0, 1);
  return dist(p, add(a, mul(ab, t)));
}
