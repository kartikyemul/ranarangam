// What each ability actually does to the world. Called by sim.js when a cast happens.
import * as V from './vec2.js';
import { AGENTS, ABILITIES } from './agents.js';
import {
  ARENA_HALF, DASH_TIME, FLASH_RANGE, FLASH_TIME,
  ZONE_R, ZONE_LIFE, WALL_LIFE, WALL_HALF_LEN,
} from './constants.js';

export function castAbility(world, i, moveDir, target, events) {
  const me = world.fighters[i];
  const foe = world.fighters[1 - i];
  const key = AGENTS[me.agent].ability;

  switch (key) {
    case 'dash': {
      me.dashT = DASH_TIME;
      me.dashDir = V.len(moveDir) > 0.1 ? V.norm(moveDir) : me.aim;
      break;
    }
    case 'flash': {
      const to = V.sub(foe.pos, me.pos);
      const facing = V.dot(me.aim, V.norm(to)) > 0.35;
      if (V.len(to) < FLASH_RANGE && facing && foe.hp > 0) foe.blind = FLASH_TIME;
      break;
    }
    case 'slow': {
      const lim = ARENA_HALF - 1;
      const pos = { x: V.clamp(target.x, -lim, lim), y: V.clamp(target.y, -lim, lim) };
      world.zones.push({ pos, r: ZONE_R, life: ZONE_LIFE, owner: i });
      break;
    }
    case 'wall': {
      const centre = V.add(me.pos, V.mul(me.aim, 3));
      const perp = { x: -me.aim.y, y: me.aim.x };
      world.walls.push({
        a: V.add(centre, V.mul(perp, WALL_HALF_LEN)),
        b: V.add(centre, V.mul(perp, -WALL_HALF_LEN)),
        life: WALL_LIFE,
        owner: i,
      });
      break;
    }
  }

  me.abilityCd = ABILITIES[key].cooldown * me.mods.abilityCd;
  events.push({ type: 'ability', by: i, ability: key, pos: { ...me.pos } });
}
