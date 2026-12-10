// In-game overlay drawn on the canvas: scores, timer, hp, ability card, banners, crosshair.
import { C, rgba } from './theme.js';
import { AGENTS, abilityOf } from '../game/agents.js';
import { perkById } from '../game/perks.js';
import { ROUNDS, WINS_NEEDED, ROUND_TIME, FLASH_TIME } from '../game/constants.js';

const FONT = '"Trebuchet MS","Segoe UI",system-ui,sans-serif';

function txt(ctx, s, x, y, size, color, align = 'center', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function glow(ctx, s, x, y, size, color) {
  txt(ctx, s, x - 4, y, size, rgba(C.you, 0.8));
  txt(ctx, s, x + 4, y, size, rgba(C.foe, 0.8));
  txt(ctx, s, x, y, size, color);
}

function bar(ctx, x, y, w, h, frac, color, rtl = false) {
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(x, y, w, h);
  const fw = w * Math.max(0, Math.min(1, frac));
  ctx.fillStyle = color;
  ctx.fillRect(rtl ? x + w - fw : x, y, fw, h);
  ctx.strokeStyle = rgba(C.white, 0.6);
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function pips(ctx, cx, y, score, color) {
  for (let k = 0; k < WINS_NEEDED; k++) {
    const x = cx + (k - (WINS_NEEDED - 1) / 2) * 26;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    if (score > k) { ctx.fillStyle = color; ctx.fill(); }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

export function drawHud(ctx, w, h, m, t) {
  const [me, foe] = m.world.fighters;

  // flashbang white-out
  if (me.blind > 0) {
    ctx.fillStyle = `rgba(255,255,235,${Math.min(me.blind / FLASH_TIME, 1) * 0.92})`;
    ctx.fillRect(0, 0, w, h);
  }

  // top strip
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, w, 92);
  txt(ctx, `ROUND ${m.round} / ${ROUNDS}`, w / 2, 28, 22, rgba(C.dim));
  txt(ctx, String(Math.max(0, Math.ceil(m.timeLeft))), w / 2, 68, 44, rgba(C.gold));
  pips(ctx, w / 2 - 110, 50, m.scores[0], rgba(C.you));
  pips(ctx, w / 2 + 110, 50, m.scores[1], rgba(C.foe));

  const bw = Math.min(w * 0.3, 380);
  txt(ctx, `YOU - ${AGENTS[me.agent].name}`, 36, 30, 22, rgba(C.you), 'left');
  bar(ctx, 36, 40, bw, 20, me.hp / me.maxHp, rgba(C.you));
  txt(ctx, String(Math.ceil(me.hp)), 36, 84, 20, rgba(C.text), 'left', 600);
  txt(ctx, `BOT - ${AGENTS[foe.agent].name}`, w - 36, 30, 22, rgba(C.foe), 'right');
  bar(ctx, w - 36 - bw, 40, bw, 20, foe.hp / foe.maxHp, rgba(C.foe), true);
  txt(ctx, String(Math.ceil(foe.hp)), w - 36, 84, 20, rgba(C.text), 'right', 600);

  // perks bought so far
  const perkText = (ids) => ids.map((id) => perkById(id).name.toUpperCase()).join('  ·  ');
  txt(ctx, perkText(m.owned[0]), 36, 112, 13, rgba(C.dim), 'left', 600);
  txt(ctx, perkText(m.owned[1]), w - 36, 112, 13, rgba(C.dim), 'right', 600);

  // ability card
  const ab = abilityOf(me.agent);
  const col = rgba(AGENTS[me.agent].color);
  const bx = w / 2 - 150;
  const by = h - 92;
  ctx.fillStyle = 'rgba(10,10,32,0.85)';
  ctx.fillRect(bx, by, 300, 64);
  ctx.strokeStyle = col;
  ctx.lineWidth = 2;
  ctx.strokeRect(bx, by, 300, 64);
  txt(ctx, ab.name, bx + 14, by + 26, 24, rgba(C.text), 'left');
  const ready = me.abilityCd <= 0;
  txt(ctx, ready ? '[SPACE] READY' : `${me.abilityCd.toFixed(1)}s`, bx + 286, by + 26, 20, ready ? rgba(C.gold) : rgba(C.dim), 'right');
  bar(ctx, bx + 14, by + 40, 272, 12, 1 - me.abilityCd / ab.cooldown, col);

  // phase banners
  if (m.phase === 'countdown') {
    txt(ctx, 'GET READY', w / 2, h * 0.34, 34, rgba(C.dim));
    const pop = 1 + (m.phaseT % 1) * 0.5;
    txt(ctx, String(Math.ceil(m.phaseT)), w / 2, h * 0.5, 130 * pop, rgba(C.white));
  } else if (m.phase === 'live') {
    const since = ROUND_TIME - m.timeLeft;
    if (since < 0.9) txt(ctx, 'FIGHT', w / 2, h * 0.45, 120, rgba(C.gold, 1 - since / 0.9));
  } else if (m.phase === 'roundOver') {
    const [s, c] = m.roundWinner === 0 ? ['ROUND WON', C.you] : m.roundWinner === 1 ? ['ROUND LOST', C.foe] : ['ROUND DRAW', C.gold];
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, h * 0.36, w, 120);
    glow(ctx, s, w / 2, h * 0.36 + 82, 84, rgba(c));
  }
}

export function drawCrosshair(ctx, x, y) {
  ctx.strokeStyle = rgba(C.white);
  ctx.lineWidth = 3;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 8, y + dy * 8);
    ctx.lineTo(x + dx * 18, y + dy * 18);
    ctx.stroke();
  }
  ctx.fillStyle = rgba(C.you);
  ctx.beginPath();
  ctx.arc(x, y, 2.5, 0, Math.PI * 2);
  ctx.fill();
}
