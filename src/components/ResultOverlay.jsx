import { useEffect } from 'react';

export default function ResultOverlay({ result, onRematch, onChange, stats }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat) return;
      if (e.code === 'Enter') onRematch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onRematch]);

  const { winner, scores } = result;
  const label = winner === 0 ? 'VICTORY' : winner === 1 ? 'DEFEAT' : 'STALEMATE';
  const cls = winner === 0 ? 'win' : winner === 1 ? 'lose' : 'draw';

  return (
    <div className="overlay result">
      <h2 className={`verdict ${cls}`}>{label}</h2>
      <p className="score">{scores[0]} - {scores[1]}</p>
      {stats && <p className="record">{stats.wins}W · {stats.losses}L · win streak {stats.streak} (best {stats.bestStreak})</p>}
      <div className="row">
        <button className="btn big" onClick={onRematch}>REMATCH <span className="hint-key">Enter</span></button>
        <button className="btn ghost" onClick={onChange}>Change agent</button>
      </div>
    </div>
  );
}
