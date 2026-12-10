import { useEffect, useRef } from 'react';
import { useInput } from '../hooks/useInput.js';
import { AGENTS } from '../game/agents.js';
import { createMatch, updateMatch } from '../game/match.js';
import { createBot } from '../game/bot.js';
import { emptyInput } from '../game/sim.js';
import * as V from '../game/vec2.js';
import { createCamera, updateCamera, orbitCamera, prepareCamera, groundPoint } from '../render/camera.js';
import { drawBackground, drawWorld } from '../render/world.js';
import { createFx } from '../render/fx.js';
import { drawHud, drawCrosshair } from '../render/hud.js';
import { play, playEvent } from '../audio/sfx.js';

// Beeps for the countdown, round start, round result and match result.
function playPhaseSounds(m, prevPhase, prevTick) {
  if (m.phase === 'countdown' && (prevPhase !== 'countdown' || Math.ceil(m.phaseT) !== prevTick)) play('tick');
  if (m.phase === prevPhase) return;
  if (m.phase === 'live') play('go');
  if (m.phase === 'roundOver') play(m.roundWinner === 0 ? 'roundWin' : m.roundWinner === 1 ? 'roundLose' : 'tick');
  if (m.phase === 'matchOver') play(m.matchWinner === 0 ? 'victory' : 'defeat');
}

// mode "demo" = slow orbiting arena behind the menus
// mode "play" = real match vs the bot (3 rounds, auto-start)
export default function GameCanvas({ mode, agent = 0, onEnd, matchRef }) {
  const canvasRef = useRef(null);
  const input = useInput(canvasRef);
  const agentRef = useRef(agent);
  const endRef = useRef(onEnd);
  agentRef.current = agent;
  endRef.current = onEnd;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const play = mode === 'play';

    const seed = (Math.random() * 2 ** 32) >>> 0;
    const foeAgent = play ? Math.floor(Math.random() * AGENTS.length) : 1;
    const match = createMatch([agentRef.current, foeAgent], seed);
    const bot = createBot(seed ^ 0xc0ffee, 0.65);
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

      if (play) {
        const k = s.keys;
        const move = {
          x: (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0),
          y: (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0) - (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0),
        };
        const [me, foe] = match.world.fighters;
        const g = groundPoint(cam, s.mx, s.my, w, h);
        const mine = {
          move,
          aim: g ? { x: g.x, y: g.z } : V.add(me.pos, me.aim),
          fire: s.left,
          ability: k.has('Space') || s.right,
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
      } else {
        match.world.fighters[0].agent = agentRef.current; // menu preview follows your pick
        orbitCamera(cam, t);
      }
      fx.update(dt);

      prepareCamera(cam, w, h);
      drawBackground(ctx, w, h, t);
      drawWorld(ctx, cam, match.world, t);
      fx.draw(ctx, cam);
      if (play) {
        drawHud(ctx, w, h, match, t);
        if (match.phase !== 'buy') drawCrosshair(ctx, s.mx, s.my);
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
  }, [mode, input]);

  return <canvas ref={canvasRef} className={`stage ${mode === 'play' ? 'play' : ''}`} />;
}
