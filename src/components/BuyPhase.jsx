import { useCallback, useEffect, useRef, useState } from 'react';
import { PERKS, perkById } from '../game/perks.js';
import { buyPerk, readyUp } from '../game/match.js';
import { play } from '../audio/sfx.js';

// Reads the live match (from GameCanvas) 10x a second; only shows during the buy phase.
const take = (m) =>
  m && m.phase === 'buy'
    ? { left: Math.ceil(m.phaseT), credits: m.credits[0], mine: [...m.owned[0]], theirs: [...m.owned[1]], round: m.round, ready: m.ready }
    : null;

export default function BuyPhase({ matchRef, disabled = false }) {
  const [snap, setSnap] = useState(null);
  const disabledRef = useRef(disabled); // keys do nothing while the game is paused
  disabledRef.current = disabled;

  const refresh = useCallback(() => {
    const next = take(matchRef.current);
    setSnap((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
  }, [matchRef]);

  useEffect(() => {
    const id = setInterval(refresh, 100);
    return () => clearInterval(id);
  }, [refresh]);

  const buy = (id) => {
    play(buyPerk(matchRef.current, 0, id) ? 'buy' : 'deny');
    refresh();
  };
  const ready = () => {
    readyUp(matchRef.current);
    play('click');
    refresh();
  };

  const open = snap !== null;
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.repeat || disabledRef.current) return;
      const m = /^Digit([1-9])$/.exec(e.code);
      if (m) {
        const perk = PERKS[Number(m[1]) - 1];
        if (perk) buy(perk.id);
      } else if (e.code === 'Enter') {
        e.preventDefault();
        ready();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!snap) return null;
  const mine = new Set(snap.mine);
  const botList = snap.theirs.map((id) => perkById(id).name).join(', ') || 'nothing';
  const noFocus = (e) => e.preventDefault(); // keeps Enter from re-clicking the last button

  return (
    <div className="overlay buy">
      <h2>BUY PHASE</h2>
      <p className="sub">Round {snap.round} done · next round starts in {snap.left}s</p>
      <div className="wallet">CREDITS <b>{snap.credits}</b></div>
      <div className="perks">
        {PERKS.map((p, i) => {
          const owned = mine.has(p.id);
          const poor = !owned && snap.credits < p.cost;
          return (
            <button key={p.id} className={`perk ${owned ? 'owned' : ''} ${poor ? 'poor' : ''}`} onMouseDown={noFocus} onClick={() => buy(p.id)}>
              <span className="num">{i + 1}</span>
              <strong>{p.name}</strong>
              <span className="desc">{p.desc}</span>
              <span className="cost">{owned ? 'OWNED' : p.cost}</span>
            </button>
          );
        })}
      </div>
      <p className="sub">BOT bought: {botList}</p>
      <button className="btn big" onMouseDown={noFocus} onClick={ready}>
        {snap.ready ? 'WAITING...' : 'READY'} <span className="hint-key">Enter</span>
      </button>
    </div>
  );
}
