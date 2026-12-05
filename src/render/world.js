// Draws the arena, cover, fighters, bullets, zones and walls.
import { C, rgba, team } from './theme.js';
import { project, depth } from './camera.js';
import { ring, line3, box, sphere, disc } from './draw3d.js';
import { AGENTS } from '../game/agents.js';
import { ARENA_HALF as H, PILLARS, SPAWNS, MAX_HP } from '../game/constants.js';

const TAU = Math.PI * 2;

export function drawBackground(ctx, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0d0d2b');
  g.addColorStop(1, '#04040f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // drifting dust motes
  for (let i = 0; i < 46; i++) {
    const x = ((i * 127.1 + t * (6 + (i % 5))) % (w + 20)) - 10;
    const y = ((i * 71.7) % h) + Math.sin(t * 0.5 + i) * 8;
    ctx.fillStyle = rgba(i % 2 ? C.you : C.foe, 0.08 + (i % 3) * 0.04);
    ctx.fillRect(x, y, 2, 2);
  }
}

function drawFloor(ctx, cam) {
  const e = H + 1;
  const corners = [[-e, -e], [e, -e], [e, e], [-e, e]].map(([x, z]) => project(cam, x, 0, z));
  if (corners.every(Boolean)) {
    ctx.fillStyle = rgba(C.floor);
    ctx.beginPath();
    corners.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = rgba(C.grid, 0.6);
  ctx.lineWidth = 1;
  ctx.beginPath();
  const seg = (a, b) => {
    const p = project(cam, a[0], 0, a[1]);
    const q = project(cam, b[0], 0, b[1]);
    if (p && q) { ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); }
  };
  for (let i = -H; i <= H; i++) {
    seg([i, -H], [i, H]);
    seg([-H, i], [H, i]);
  }
  ctx.stroke();
}

function drawZones(ctx, cam, w, t) {
  for (const z of w.zones) {
    const fade = Math.min(z.life / 0.6, 1);
    const col = team(z.owner);
    ring(ctx, cam, z.pos.x, 0.03, z.pos.y, z.r, rgba(col, 0.85 * fade), 2);
    ring(ctx, cam, z.pos.x, 0.03, z.pos.y, z.r * (0.55 + 0.1 * Math.sin(t * 4)), rgba(col, 0.5 * fade));
    ring(ctx, cam, z.pos.x, 0.03, z.pos.y, z.r * 0.2, rgba(col, 0.35 * fade));
    for (let k = 0; k < 6; k++) {
      const a = t * 0.8 + (k * TAU) / 6;
      const y = ((t * 0.9 + k * 0.37) % 1) * 1.6;
      sphere(ctx, cam, z.pos.x + Math.cos(a) * z.r * 0.6, y, z.pos.y + Math.sin(a) * z.r * 0.6, 0.07, col, 0.8 * fade);
    }
  }
}

function fighterItem(ctx, cam, w, i, t) {
  const f = w.fighters[i];
  const col = team(i);
  const acc = AGENTS[f.agent].color;
  return {
    d: depth(cam, f.pos.x, 0.5, f.pos.y),
    draw() {
      if (f.hp <= 0) {
        box(ctx, cam, f.pos.x, 0.12, f.pos.y, 1.2, 0.24, 0.9, C.dim, null, 0.7);
        return;
      }
      if (f.dashT > 0) {
        for (let k = 1; k < 4; k++) {
          box(ctx, cam, f.pos.x - f.dashDir.x * 0.5 * k, 0.55, f.pos.y - f.dashDir.y * 0.5 * k, 0.9, 1.1, 0.9, col, null, 0.35 - k * 0.08);
        }
      }
      const bob = Math.sin(t * 6 + i) * 0.03 * Math.min(Math.hypot(f.vel.x, f.vel.y), 6) / 6;
      box(ctx, cam, f.pos.x, 0.55 + bob, f.pos.y, 0.9, 1.1, 0.9, col, rgba(C.white, 0.9));
      sphere(ctx, cam, f.pos.x, 1.4 + bob, f.pos.y, 0.32, acc);

      // gun
      const g0 = [f.pos.x, 0.8, f.pos.y];
      const g1 = [g0[0] + f.aim.x * 1.2, 0.8, g0[2] + f.aim.y * 1.2];
      line3(ctx, cam, g0, g1, rgba(C.white), 3);
      sphere(ctx, cam, g1[0], g1[1], g1[2], 0.1, col);

      // hp bar floating above the head
      const frac = Math.max(0, f.hp / MAX_HP);
      line3(ctx, cam, [f.pos.x - 0.55, 2.1, f.pos.y], [f.pos.x + 0.55, 2.1, f.pos.y], rgba(C.dim, 0.4), 5);
      if (frac > 0) line3(ctx, cam, [f.pos.x - 0.55, 2.1, f.pos.y], [f.pos.x - 0.55 + 1.1 * frac, 2.1, f.pos.y], rgba(col), 5);

      if (f.blind > 0) {
        for (let k = 0; k < 3; k++) {
          const a = t * 5 + (k * TAU) / 3;
          sphere(ctx, cam, f.pos.x + Math.cos(a) * 0.5, 2.5, f.pos.y + Math.sin(a) * 0.5, 0.09, C.gold);
        }
      }
    },
  };
}

export function drawWorld(ctx, cam, w, t) {
  drawFloor(ctx, cam);

  // ground layer: emblem, spawn pads, zones, shadows + auras
  [1.2, 2.4, 3.6].forEach((r, i) => ring(ctx, cam, 0, 0.02, 0, r, rgba(C.gold, 0.5 - i * 0.13)));
  SPAWNS.forEach((s, i) => {
    ring(ctx, cam, s.x, 0.02, s.y, 1.6, rgba(team(i), 0.8), 2);
    ring(ctx, cam, s.x, 0.02, s.y, 1.0, rgba(team(i), 0.4));
  });
  drawZones(ctx, cam, w, t);
  w.fighters.forEach((f, i) => {
    if (f.hp <= 0) return;
    disc(ctx, cam, f.pos.x, 0.01, f.pos.y, 0.85, 'rgba(0,0,0,0.35)');
    ring(ctx, cam, f.pos.x, 0.03, f.pos.y, 0.95, rgba(team(i), 0.9), 2);
    ring(ctx, cam, f.pos.x, 0.03, f.pos.y, 1.15 + 0.05 * Math.sin(t * 3), rgba(AGENTS[f.agent].color, 0.35));
  });

  // everything tall gets sorted far -> near so it overlaps correctly
  const items = [];
  const edge = rgba(C.gold, 0.85);

  const long = 2 * H + 1.6;
  for (const [cx, cz, sx, sz] of [[0, -H - 0.4, long, 0.5], [0, H + 0.4, long, 0.5], [-H - 0.4, 0, 0.5, long], [H + 0.4, 0, 0.5, long]]) {
    items.push({ d: depth(cam, cx, 0.3, cz), draw: () => box(ctx, cam, cx, 0.3, cz, sx, 0.6, sz, C.gold, edge, 0.35) });
  }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = sx * (H + 0.4);
    const z = sz * (H + 0.4);
    items.push({
      d: depth(cam, x, 1.5, z),
      draw() {
        box(ctx, cam, x, 1.5, z, 0.9, 3, 0.9, C.pillar, edge);
        sphere(ctx, cam, x, 3.4, z, 0.25 + 0.1 * Math.sin(t * 3 + sx + sz), C.white);
      },
    });
  }
  PILLARS.forEach((p, k) => {
    items.push({
      d: depth(cam, p.x, 1.2, p.y),
      draw() {
        box(ctx, cam, p.x, 1.2, p.y, p.r * 2, 2.4, p.r * 2, C.pillar, edge);
        sphere(ctx, cam, p.x, 3 + Math.sin(t * 2 + k) * 0.15, p.y, 0.22, C.gold);
      },
    });
  });
  for (const wl of w.walls) {
    const fade = Math.min(wl.life / 0.5, 1);
    const mid = { x: (wl.a.x + wl.b.x) / 2, y: (wl.a.y + wl.b.y) / 2 };
    items.push({
      d: depth(cam, mid.x, 0.9, mid.y),
      draw() {
        for (let k = 0; k <= 6; k++) {
          const px = wl.a.x + ((wl.b.x - wl.a.x) * k) / 6;
          const pz = wl.a.y + ((wl.b.y - wl.a.y) * k) / 6;
          box(ctx, cam, px, 0.9, pz, 0.5, 1.8, 0.5, team(wl.owner), rgba(C.white, 0.6 * fade), 0.55 * fade);
        }
      },
    });
  }
  for (const b of w.bullets) {
    items.push({
      d: depth(cam, b.pos.x, 0.8, b.pos.y),
      draw() {
        const col = team(b.owner);
        line3(ctx, cam, [b.pos.x - b.vel.x * 0.03, 0.8, b.pos.y - b.vel.y * 0.03], [b.pos.x, 0.8, b.pos.y], rgba(col, 0.8), 3);
        sphere(ctx, cam, b.pos.x, 0.8, b.pos.y, 0.26, col, 0.35);
        sphere(ctx, cam, b.pos.x, 0.8, b.pos.y, 0.15, C.white);
      },
    });
  }
  items.push(fighterItem(ctx, cam, w, 0, t), fighterItem(ctx, cam, w, 1, t));

  items.sort((a, b) => b.d - a.d);
  for (const it of items) it.draw();
}
