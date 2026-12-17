import { useEffect } from 'react';
import { AGENTS, ABILITIES } from '../game/agents.js';
import { DIFFICULTIES } from '../game/difficulty.js';

export default function AgentSelect({ selected, onSelect, onFight, onBack, difficulty = 'normal', onDifficulty = () => {} }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat) return;
      const n = AGENTS.length;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') onSelect((selected + n - 1) % n);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') onSelect((selected + 1) % n);
      else if (/^Digit[1-4]$/.test(e.code)) onSelect(Number(e.code.slice(5)) - 1);
      else if (e.code === 'Enter') onFight();
      else if (e.code === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, onSelect, onFight, onBack]);

  return (
    <div className="overlay select">
      <h2>CHOOSE YOUR AGENT</h2>
      <p className="sub">click a card or use ← → / 1-4 · Enter to fight · Esc back</p>
      <div className="cards">
        {AGENTS.map((a, i) => {
          const ab = ABILITIES[a.ability];
          return (
            <button
              key={a.id}
              className={`card ${i === selected ? 'sel' : ''}`}
              style={{ '--c': `rgb(${a.color.join(',')})` }}
              onClick={() => onSelect(i)}
              onDoubleClick={onFight}
            >
              <span className="num">{i + 1}</span>
              <span className="emblem" />
              <strong className="name">{a.name}</strong>
              <em className="role">{a.role}</em>
              <span className="ab">{ab.name}</span>
              <span className="desc">{ab.desc}</span>
            </button>
          );
        })}
      </div>
      <div className="diff">
        {DIFFICULTIES.map((d) => (
          <button key={d.id} className={`chip ${d.id === difficulty ? 'on' : ''}`} onClick={() => onDifficulty(d.id)} title={d.blurb}>
            {d.name}
          </button>
        ))}
        <span className="blurb">{DIFFICULTIES.find((d) => d.id === difficulty)?.blurb}</span>
      </div>
      <div className="row">
        <button className="btn ghost" onClick={onBack}>Back</button>
        <button className="btn big" onClick={onFight}>FIGHT</button>
      </div>
    </div>
  );
}
