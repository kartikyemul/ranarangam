// Single-player opponent: strafes, keeps mid range, fires in bursts, uses its ability.
import * as V from './vec2.js';
import { createRng } from './rng.js';
import { AGENTS } from './agents.js';
import { FLASH_RANGE, BULLET_SPEED } from './constants.js';

export function createBot(seed = 7, skill = 0.65) {
  const rng = createRng(seed);
  let strafe = 1;
  let strafeT = 0;
  let burstT = 0;
  let firing = false;

  return {
    skill,
    decide(me, foe, dt) {
      strafeT -= dt;
      if (strafeT <= 0) {
        strafe = rng.chance(0.5) ? 1 : -1;
        strafeT = rng.range(0.6, 1.6);
      }
      burstT -= dt;
      if (burstT <= 0) {
        firing = !firing;
        burstT = firing ? rng.range(0.5, 1.2) : rng.range(0.2, 0.7);
      }

      const to = V.sub(foe.pos, me.pos);
      const d = V.len(to);
      const dir = V.norm(to);
      const perp = V.v(-dir.y, dir.x);
      const radial = d > 9 ? 1 : d < 5 ? -1 : 0;
      const move = V.clampLen(V.add(V.mul(dir, radial), V.mul(perp, strafe * 0.9)), 1);

      // better bots lead their shots (aim where you are going); worse aim when skill is low or flashed
      const err = (1 - skill) * 1.6 + (me.blind > 0 ? 3 : 0);
      const leadTime = (d / BULLET_SPEED) * (0.3 + 0.7 * skill);
      const aim = V.add(
        V.add(foe.pos, V.mul(foe.vel, leadTime)),
        V.v(rng.range(-err, err), rng.range(-err, err)),
      );

      const key = AGENTS[me.agent].ability;
      const useful =
        key === 'dash' ? d > 4
        : key === 'flash' ? d < FLASH_RANGE - 1 && V.dot(me.aim, dir) > 0.5
        : key === 'slow' ? d < 13
        : d < 12;
      const ability = me.abilityCd <= 0 && rng.chance(dt * 1.2) && useful;

      return { move, aim, fire: firing && d < 16 && me.hp > 0, ability };
    },
  };
}
