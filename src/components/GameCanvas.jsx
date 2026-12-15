import { useEffect, useRef, useState } from 'react';
import { useInput } from '../hooks/useInput.js';
import TouchControls from './TouchControls.jsx';
import { AGENTS } from '../game/agents.js';
import { getDifficulty } from '../game/difficulty.js';
import { createMatch, updateMatch } from '../game/match.js';
import { createBot } from '../game/bot.js';
import { emptyInput } from '../game/sim.js';
import * as V from '../game/vec2.js';
import { createCamera, updateCamera, orbitCamera, prepareCamera, groundPoint } from '../render/camera.js';
import { drawBackground, drawWorld } from '../render/world.js';
import { createFx } from '../render/fx.js';
import { drawHud, drawCrosshair } from '../render/hud.js';
import { play, playEvent } from '../audio/sfx.js';

const detectTouch = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;

// Beeps for the countdown, round start, round result and match result.
function playPhaseSounds(m, prevPhase, prevTick) {
  if (m.phase === 'countdown' && (prevPhase !== 'countdown' || Math.ceil(m.phaseT) !== prevTick)) play('tick');
  if (m.phase === prevPhase) return;
  if (m.phase === 'live') play('go');
  if (m.phase === 'roundOver') play(m.roundWinner === 0 ? 'roundWin' : m.roundWinner === 1 ? 'roundLose' : 'tick');
  if (m.phase === 'matchOver') play(m.matchWinner === 0 ? 'victory' : 'defeat');
}

// mode "demo" = slow orbiting arena behind the menus
// mode "play" = real match vs the bot (3 rounds, auto-start, buy phase between rounds)
export default function GameCanvas({ mode, agent = 0, difficulty = 'normal', onEnd, matchRef, pausedRef }) {
  const canvasRef = useRef(null);
  const input = useInput(canvasRef);
  const [isTouch] = useState(detectTouch);
  const agentRef = useRef(agent);
  const diffRef = useRef(difficulty);
  const endRef = useRef(onEnd);
  agentRef.current = agent;
  diffRef.current = difficulty;
  endRef.current = onEnd;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const play_ = mode === 'play';

    const seed = (Math.random() * 2 ** 32) >>> 0;
    const foeAgent = play_ ? Math.floor(Math.random() * AGENTS.length) : 1;
    const match = createMatch([agentRef.current, foeAgent], seed);
    const bot = createBot(seed ^ 0xc0ffee, getDifficulty(diffRef.current).skill);
    const cam = createCamera();
    const fx = createFx();
    if (matchRef) matchRef.current = match; // the buy screen reads the live match from here
    let prevPhase = '';
    let prevTick = -1;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let raf;
    let last = performance.now();
    let t = 0;
    let ended = false;

    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const s = input.current;
      const paused = !!pausedRef?.current;

      if (play_) {
        if (!paused) {
          const k = s.keys;
          const keyMove = {
            x: (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0),
            y: (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0),
          };
          const move = s.stick ?? keyMove; // touch stick wins when it is being used
          const [me, foe] = match.world.fighters;

          let aim;
          if (s.aimDir) {
            const d = V.norm(s.aimDir);
            aim = { x: me.pos.x + d.x * 8, y: me.pos.y + d.y * 8 };
          } else if (s.touch) {
            aim = V.add(me.pos, me.aim); // keep facing the same way
          } else {
            const g = groundPoint(cam, s.mx, s.my, w, h);
            aim = g ? { x: g.x, y: g.z } : V.add(me.pos, me.aim);
          }

          const mine = {
            move,
            aim,
            fire: s.left || !!s.touchFire,
            ability: k.has('Space') || s.right || !!s.touchAbility,
          };
          const theirs = match.phase === 'live' ? bot.decide(foe, me, dt) : emptyInput();
          for (const e of updateMatch(match, dt, [mine, theirs])) {
            fx.onEvent(e, cam);
            playEvent(e);
          }
          playPhaseSounds(match, prevPhase, prevTick);
          prevPhase = match.phase;
          prevTick = Math.ceil(match.phaseT);
          updateCamera(cam, dt);
        }
      } else {
        match.world.fighters[0].agent = agentRef.current; // menu preview follows your pick
        orbitCamera(cam, t);
      }
      fx.update(paused ? 0 : dt);

      prepareCamera(cam, w, h);
      drawBackground(ctx, w, h, t);
      drawWorld(ctx, cam, match.world, t);
      fx.draw(ctx, cam);
      if (play_) {
        drawHud(ctx, w, h, match, t);
        if (match.phase !== 'buy' && !s.touch) drawCrosshair(ctx, s.mx, s.my);
        if (match.phase === 'matchOver' && !ended) {
          ended = true;
          endRef.current?.({ winner: match.matchWinner, scores: [...match.scores] });
        }
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      if (matchRef) matchRef.current = null;
    };
  }, [mode, input]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <canvas ref={canvasRef} className={`stage ${mode === 'play' ? 'play' : ''}`} />
      {mode === 'play' && isTouch && <TouchControls input={input} />}
    </>
  );
}
