import { useCallback, useEffect, useRef, useState } from 'react';
import GameCanvas from './components/GameCanvas.jsx';
import TitleScreen from './components/TitleScreen.jsx';
import AgentSelect from './components/AgentSelect.jsx';
import BuyPhase from './components/BuyPhase.jsx';
import PauseOverlay from './components/PauseOverlay.jsx';
import ResultOverlay from './components/ResultOverlay.jsx';
import { isMuted, play, setMuted, unlock } from './audio/sfx.js';
import { loadStats, recordMatch, saveStats } from './game/stats.js';
import { getDifficulty } from './game/difficulty.js';

const loadDifficulty = () => {
  try {
    return getDifficulty(localStorage.getItem('rr_diff')).id;
  } catch {
    return 'normal';
  }
};

// screens: title -> select -> play (buy phase, pause and result overlays show during play)
export default function App() {
  const [screen, setScreen] = useState('title');
  const [agent, setAgent] = useState(0);
  const [difficulty, setDifficulty] = useState(loadDifficulty);
  const [run, setRun] = useState(0); // bump to start a fresh match
  const [result, setResult] = useState(null);
  const [paused, setPaused] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [stats, setStats] = useState(loadStats);
  const matchRef = useRef(null); // live match, shared with the buy screen
  const pausedRef = useRef(false); // read by the game loop every frame
  const statsRef = useRef(stats);
  pausedRef.current = paused;

  const fight = useCallback(() => {
    play('go');
    setResult(null);
    setPaused(false);
    setRun((r) => r + 1);
    setScreen('play');
  }, []);
  const toSelect = useCallback(() => {
    setResult(null);
    setPaused(false);
    setScreen('select');
  }, []);
  const toTitle = useCallback(() => setScreen('title'), []);
  const pickAgent = useCallback((i) => {
    play('click');
    setAgent(i);
  }, []);
  const pickDifficulty = useCallback((id) => {
    play('click');
    setDifficulty(id);
    try {
      localStorage.setItem('rr_diff', id);
    } catch {
      /* ignore */
    }
  }, []);
  const toggleMute = useCallback(() => {
    const next = !isMuted();
    setMuted(next);
    setMutedState(next);
  }, []);
  const togglePause = useCallback(() => setPaused((p) => !p), []);

  const handleEnd = useCallback((r) => {
    setResult(r);
    const next = recordMatch(statsRef.current, r);
    statsRef.current = next;
    saveStats(next);
    setStats(next);
  }, []);

  // browsers need a click/keypress before audio can start
  useEffect(() => {
    const go = () => unlock();
    window.addEventListener('pointerdown', go);
    window.addEventListener('keydown', go);
    return () => {
      window.removeEventListener('pointerdown', go);
      window.removeEventListener('keydown', go);
    };
  }, []);

  // M = mute, P / Esc = pause (Esc after the match ends goes back to agent select)
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyM') toggleMute();
      if (screen !== 'play') return;
      if (e.code === 'Escape') (result ? toSelect : togglePause)();
      if (e.code === 'KeyP' && !result) togglePause();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, result, toSelect, toggleMute, togglePause]);

  // switching tabs or windows pauses the match
  useEffect(() => {
    if (screen !== 'play') return undefined;
    const onBlur = () => setPaused(true);
    window.addEventListener('blur', onBlur);
    return () => window.removeEventListener('blur', onBlur);
  }, [screen]);

  const playing = screen === 'play';

  return (
    <div className="app">
      <GameCanvas
        key={playing ? `play-${run}` : 'demo'}
        mode={playing ? 'play' : 'demo'}
        agent={agent}
        difficulty={difficulty}
        onEnd={handleEnd}
        matchRef={matchRef}
        pausedRef={pausedRef}
      />
      {screen === 'title' && <TitleScreen onPlay={toSelect} stats={stats} />}
      {screen === 'select' && (
        <AgentSelect
          selected={agent}
          onSelect={pickAgent}
          onFight={fight}
          onBack={toTitle}
          difficulty={difficulty}
          onDifficulty={pickDifficulty}
        />
      )}
      {playing && <BuyPhase matchRef={matchRef} disabled={paused} />}
      {playing && result && <ResultOverlay result={result} stats={stats} onRematch={fight} onChange={toSelect} />}
      {playing && paused && !result && <PauseOverlay onResume={togglePause} onRestart={fight} onQuit={toSelect} />}
      <button className="mute" onClick={toggleMute} title="Sound on/off (M)" aria-label="Toggle sound">
        {muted ? '🔇' : '🔊'}
      </button>
      {playing && !result && (
        <button className="pausebtn" onClick={togglePause} title="Pause (P)" aria-label="Pause">⏸</button>
      )}
      <div className="rotate-hint">Rotate your phone sideways for the best view</div>
    </div>
  );
}
