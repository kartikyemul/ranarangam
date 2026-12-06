import { useEffect } from 'react';

export default function TitleScreen({ onPlay }) {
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
