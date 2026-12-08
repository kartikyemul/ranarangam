// Real-time arena simulation: movement, shooting, cover. Pure functions, no DOM.
import * as V from './vec2.js';
import { createRng } from './rng.js';
import { castAbility } from './abilities.js';
import { defaultMods } from './perks.js';
import {
  ARENA_HALF, FIGHTER_R, MAX_HP, MOVE_SPEED, BULLET_SPEED, BULLET_DMG, BULLET_LIFE,
  FIRE_CD, DASH_SPEED, SLOW_FACTOR, PILLARS, SPAWNS,
} from './constants.js';

export const emptyInput = () => ({ move: V.v(), aim: V.v(), fire: false, ability: false });

export function createFighter(agent, spawn, aim, mods = defaultMods()) {
  return {
    agent,
    mods, // perks bought in the buy phase
    pos: { ...spawn },
    vel: V.v(),
    aim,
    maxHp: MAX_HP + mods.hp,
    hp: MAX_HP + mods.hp,
    abilityCd: mods.startReady ? 0 : 2, // short opening lock so abilities are not instant
    fireCd: 0,
    blind: 0,
    dashT: 0,
    dashDir: V.v(),
  };
}

export function createWorld(agents, seed = 1, mods = [defaultMods(), defaultMods()]) {
  return {
    fighters: [
      createFighter(agents[0], SPAWNS[0], V.v(1, 0), mods[0]),
      createFighter(agents[1], SPAWNS[1], V.v(-1, 0), mods[1]),
    ],
    bullets: [],
    zones: [],
    walls: [],
    time: 0,
    rng: createRng(seed),
  };
}

// Advance the world by dt seconds. Returns a list of events (shots, hits...) for fx.
export function stepWorld(w, dt, inputs) {
  const events = [];
  w.time += dt;

  for (const f of w.fighters) {
    f.abilityCd = Math.max(0, f.abilityCd - dt);
    f.fireCd = Math.max(0, f.fireCd - dt);
    f.blind = Math.max(0, f.blind - dt);
  }
  for (const z of w.zones) z.life -= dt;
  for (const wl of w.walls) wl.life -= dt;
  w.zones = w.zones.filter((z) => z.life > 0);
  w.walls = w.walls.filter((wl) => wl.life > 0);

  for (let i = 0; i < 2; i++) {
    const f = w.fighters[i];
    if (f.hp <= 0) continue;
    const inp = inputs[i];

    const toAim = V.sub(inp.aim, f.pos);
    if (V.len(toAim) > 0.05) f.aim = V.norm(toAim);

    if (inp.ability && f.abilityCd <= 0) castAbility(w, i, inp.move, inp.aim, events);

    // movement (slower inside an enemy zone)
    const slowed = w.zones.some((z) => z.owner !== i && V.dist(z.pos, f.pos) < z.r);
    const base = MOVE_SPEED * f.mods.speed;
    const speed = slowed ? base * SLOW_FACTOR : base;
    let vel;
    if (f.dashT > 0) {
      f.dashT -= dt;
      vel = V.mul(f.dashDir, DASH_SPEED);
    } else {
      vel = V.mul(V.clampLen(inp.move, 1), speed);
    }
    let np = V.add(f.pos, V.mul(vel, dt));
    const lim = ARENA_HALF - FIGHTER_R;
    np = { x: V.clamp(np.x, -lim, lim), y: V.clamp(np.y, -lim, lim) };
    for (const p of PILLARS) {
      const d = V.sub(np, p);
      const min = p.r + FIGHTER_R;
      if (V.len(d) < min) np = V.add(p, V.mul(V.norm(d), min));
    }
    f.vel = vel;
    f.pos = np;

    // shooting (a flashed fighter sprays wildly)
    if (inp.fire && f.fireCd <= 0) {
      f.fireCd = FIRE_CD * f.mods.fireCd;
      let dir = f.aim;
      if (f.blind > 0) dir = V.fromAngle(V.angle(dir) + w.rng.range(-0.45, 0.45));
      const origin = V.add(f.pos, V.mul(dir, FIGHTER_R + 0.2));
      w.bullets.push({ pos: origin, vel: V.mul(dir, BULLET_SPEED), owner: i, life: BULLET_LIFE });
      events.push({ type: 'shot', by: i, pos: origin });
    }
  }

  // fighters should not overlap each other
  const [a, b] = w.fighters;
  const d = V.sub(a.pos, b.pos);
  const gap = FIGHTER_R * 2;
  if (V.len(d) < gap && V.len(d) > 1e-4) {
    const push = V.mul(V.norm(d), (gap - V.len(d)) * 0.5);
    a.pos = V.add(a.pos, push);
    b.pos = V.sub(b.pos, push);
  }

  stepBullets(w, dt, events);
  return events;
}

function stepBullets(w, dt, events) {
  const keep = [];
  for (const b of w.bullets) {
    b.pos = V.add(b.pos, V.mul(b.vel, dt));
    b.life -= dt;
    if (b.life <= 0) continue;

    const blocked =
      Math.abs(b.pos.x) > ARENA_HALF ||
      Math.abs(b.pos.y) > ARENA_HALF ||
      PILLARS.some((p) => V.dist(b.pos, p) < p.r) ||
      w.walls.some((wl) => V.distPointSegment(b.pos, wl.a, wl.b) < 0.35);
    if (blocked) {
      events.push({ type: 'blocked', pos: { ...b.pos } });
      continue;
    }

    let hit = false;
    for (let t = 0; t < 2; t++) {
      const f = w.fighters[t];
      if (t === b.owner || f.hp <= 0) continue;
      if (V.dist(b.pos, f.pos) < FIGHTER_R + 0.15) {
        f.hp = Math.max(0, f.hp - BULLET_DMG * w.fighters[b.owner].mods.dmg);
        events.push({ type: 'hit', target: t, by: b.owner, pos: { ...b.pos } });
        if (f.hp <= 0) events.push({ type: 'down', who: t, pos: { ...f.pos } });
        hit = true;
        break;
      }
    }
    if (!hit) keep.push(b);
  }
  w.bullets = keep;
}
