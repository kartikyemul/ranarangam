import { useEffect } from 'react';

export default function TitleScreen({ onPlay, stats }) {
  const touch = typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches;
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onPlay();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onPlay]);

  return (
    <div className="overlay title">
      <h1 className="logo">RANARANGAM</h1>
      <p className="tagline">three rounds · one champion · zero mercy</p>
      <button className="btn big" onClick={onPlay}>
        PLAY <span className="hint-key">Enter</span>
      </button>
      {stats && stats.played > 0 && (
        <p className="record">
          {stats.wins}W · {stats.losses}L{stats.draws > 0 ? ` · ${stats.draws}D` : ''} · best streak {stats.bestStreak}
        </p>
      )}
      {touch && <p className="foot">Touch: left thumb moves · right thumb aims + fires · SKILL button = ability</p>}
      <ul className="controls">
        <li><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> move</li>
        <li><kbd>Mouse</kbd> aim</li>
        <li><kbd>Click</kbd> fire</li>
        <li><kbd>Space</kbd> / <kbd>Right click</kbd> ability</li>
      </ul>
      <p className="foot">single player vs bot · best for desktop (keyboard + mouse)</p>
    </div>
  );
}
