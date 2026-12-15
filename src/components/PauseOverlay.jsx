export default function PauseOverlay({ onResume, onRestart, onQuit }) {
  return (
    <div className="overlay pause">
      <h2>PAUSED</h2>
      <div className="col">
        <button className="btn big" onClick={onResume}>RESUME <span className="hint-key">Esc / P</span></button>
        <button className="btn" onClick={onRestart}>Restart match</button>
        <button className="btn ghost" onClick={onQuit}>Quit to menu</button>
      </div>
    </div>
  );
}
