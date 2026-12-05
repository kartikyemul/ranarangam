// Juice: sparks, shockwave rings and screen shake, driven by sim events.
import { C, rgba, team } from './theme.js';
import { ring, sphere } from './draw3d.js';
import { FLASH_RANGE, ZONE_R } from '../game/constants.js';

const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);

export function createFx() {
  const parts = [];
  const ripples = [];

  const burst = (x, y, z, n, speed, size, col, up) => {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, TAU);
      const s = rnd(0.3, 1) * speed;
      const life = rnd(0.3, 0.7);
      parts.push({ x, y, z, vx: Math.cos(a) * s, vy: rnd(0.2, 1) * up * speed * 0.6, vz: Math.sin(a) * s, life, max: life, size, col });
    }
  };
  const ripple = (x, z, maxR, life, col) => ripples.push({ x, z, maxR, life, max: life, col });

  return {
    onEvent(e, cam) {
      switch (e.type) {
        case 'shot':
          burst(e.pos.x, 0.8, e.pos.y, 3, 3, 0.06, team(e.by), 0.5);
          break;
        case 'hit':
          burst(e.pos.x, 0.8, e.pos.y, 14, 6, 0.09, [255, 128, 77], 1);
          cam.shake = Math.min(cam.shake + 0.25, 1.2);
          break;
        case 'blocked':
          burst(e.pos.x, 0.8, e.pos.y, 5, 3, 0.06, C.white, 0.6);
          break;
        case 'ability':
          if (e.ability === 'dash') burst(e.pos.x, 0.3, e.pos.y, 10, 4, 0.08, team(e.by), 0.4);
          if (e.ability === 'flash') ripple(e.pos.x, e.pos.y, FLASH_RANGE, 0.5, C.white);
          if (e.ability === 'slow') ripple(e.pos.x, e.pos.y, ZONE_R + 1, 0.6, team(e.by));
          if (e.ability === 'wall') burst(e.pos.x, 0.5, e.pos.y, 12, 3.5, 0.08, team(e.by), 0.8);
          break;
        case 'down':
          burst(e.pos.x, 0.8, e.pos.y, 40, 8, 0.12, team(e.who), 1.2);
          burst(e.pos.x, 0.8, e.pos.y, 20, 5, 0.08, C.white, 1);
          ripple(e.pos.x, e.pos.y, 5, 0.7, team(e.who));
          cam.shake = 1.2;
          break;
      }
    },

    update(dt) {
      for (const p of parts) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.vy -= 9 * dt;
        if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.3; p.vx *= 0.8; p.vz *= 0.8; }
        p.life -= dt;
      }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
      for (const r of ripples) r.life -= dt;
      for (let i = ripples.length - 1; i >= 0; i--) if (ripples[i].life <= 0) ripples.splice(i, 1);
    },

    draw(ctx, cam) {
      ctx.globalCompositeOperation = 'lighter'; // additive = glowy
      for (const p of parts) {
        const k = Math.max(0, Math.min(1, p.life / p.max));
        sphere(ctx, cam, p.x, p.y, p.z, p.size * (0.5 + 0.5 * k), p.col, k);
      }
      for (const r of ripples) {
        const k = Math.max(0, Math.min(1, r.life / r.max));
        ring(ctx, cam, r.x, 0.06, r.z, r.maxR * (1 - k * k), rgba(r.col, k), 3);
      }
      ctx.globalCompositeOperation = 'source-over';
    },
  };
}
