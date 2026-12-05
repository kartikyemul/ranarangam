// Small 3D drawing helpers on top of the 2D canvas: lines, rings, spheres, shaded boxes.
import { project } from './camera.js';
import { rgba, C } from './theme.js';

const TAU = Math.PI * 2;

export function line3(ctx, cam, a, b, color, width = 1.5) {
  const p = project(cam, a[0], a[1], a[2]);
  const q = project(cam, b[0], b[1], b[2]);
  if (!p || !q) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(q.x, q.y);
  ctx.stroke();
}

// Flat circle outline lying at height y.
export function ring(ctx, cam, x, y, z, r, color, width = 1.5, n = 36) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  let started = false;
  for (let k = 0; k <= n; k++) {
    const a = (k / n) * TAU;
    const p = project(cam, x + Math.cos(a) * r, y, z + Math.sin(a) * r);
    if (!p) { started = false; continue; }
    if (started) ctx.lineTo(p.x, p.y);
    else { ctx.moveTo(p.x, p.y); started = true; }
  }
  ctx.stroke();
}

// Flat filled circle (used for shadows).
export function disc(ctx, cam, x, y, z, r, color, n = 20) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU;
    const p = project(cam, x + Math.cos(a) * r, y, z + Math.sin(a) * r);
    if (!p) return;
    if (k === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
  ctx.fill();
}

export function sphere(ctx, cam, x, y, z, r, color, alpha = 1) {
  const p = project(cam, x, y, z);
  if (!p) return;
  const rp = Math.max(r * p.k, 0.6);
  ctx.fillStyle = rgba(color, alpha);
  ctx.beginPath();
  ctx.arc(p.x, p.y, rp, 0, TAU);
  ctx.fill();
  if (rp > 3) {
    ctx.fillStyle = rgba(C.white, 0.35 * alpha);
    ctx.beginPath();
    ctx.arc(p.x - rp * 0.3, p.y - rp * 0.3, rp * 0.35, 0, TAU);
    ctx.fill();
  }
}

// corner index bits: x = 1, y = 2, z = 4
const CORNERS = [
  [-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1],
  [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1],
];
// k = how bright each face is (top lit, sides darker) - cheap fake lighting
const FACES = [
  { n: [0, 1, 0], c: [2, 3, 7, 6], k: 1.0 },
  { n: [1, 0, 0], c: [1, 3, 7, 5], k: 0.62 },
  { n: [-1, 0, 0], c: [0, 2, 6, 4], k: 0.62 },
  { n: [0, 0, 1], c: [4, 5, 7, 6], k: 0.8 },
  { n: [0, 0, -1], c: [0, 1, 3, 2], k: 0.5 },
];

// Shaded axis-aligned box. Only faces pointing at the camera are drawn, far to near.
export function box(ctx, cam, cx, cy, cz, sx, sy, sz, color, edge = null, alpha = 1) {
  const pts = CORNERS.map((c) => project(cam, cx + (c[0] * sx) / 2, cy + (c[1] * sy) / 2, cz + (c[2] * sz) / 2));
  if (pts.some((p) => !p)) return;

  const visible = [];
  for (const f of FACES) {
    const toCam = [
      cam.eye[0] - (cx + (f.n[0] * sx) / 2),
      cam.eye[1] - (cy + (f.n[1] * sy) / 2),
      cam.eye[2] - (cz + (f.n[2] * sz) / 2),
    ];
    if (f.n[0] * toCam[0] + f.n[1] * toCam[1] + f.n[2] * toCam[2] <= 0) continue;
    visible.push({ f, d: f.c.reduce((s, ci) => s + pts[ci].d, 0) });
  }
  visible.sort((a, b) => b.d - a.d);

  for (const { f } of visible) {
    ctx.beginPath();
    f.c.forEach((ci, i) => (i ? ctx.lineTo(pts[ci].x, pts[ci].y) : ctx.moveTo(pts[ci].x, pts[ci].y)));
    ctx.closePath();
    ctx.fillStyle = rgba(color, alpha, f.k);
    ctx.fill();
    if (edge) {
      ctx.strokeStyle = edge;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
}
