import { useCallback, useEffect, useRef, useState } from 'react';
import GameCanvas from './components/GameCanvas.jsx';
import TitleScreen from './components/TitleScreen.jsx';
import AgentSelect from './components/AgentSelect.jsx';
import BuyPhase from './components/BuyPhase.jsx';
import ResultOverlay from './components/ResultOverlay.jsx';
import { isMuted, play, setMuted, unlock } from './audio/sfx.js';

// screens: title -> select -> play (buy phase + result overlays show during play)
export default function App() {
  const [screen, setScreen] = useState('title');
  const [agent, setAgent] = useState(0);
  const [run, setRun] = useState(0); // bump to start a fresh match
  const [result, setResult] = useState(null);
  const [muted, setMutedState] = useState(isMuted());
  const matchRef = useRef(null); // live match, shared with the buy screen

  const fight = useCallback(() => {
    play('go');
    setResult(null);
    setRun((r) => r + 1);
    setScreen('play');
  }, []);
  const toSelect = useCallback(() => {
    setResult(null);
    setScreen('select');
  }, []);
  const toTitle = useCallback(() => setScreen('title'), []);
  const pickAgent = useCallback((i) => {
    play('click');
    setAgent(i);
  }, []);
  const toggleMute = useCallback(() => {
    const next = !isMuted();
    setMuted(next);
    setMutedState(next);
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

  // Esc leaves a running match, M mutes
  useEffect(() => {
    const onKey = (e) => {
      if (e.repeat) return;
      if (e.code === 'KeyM') toggleMute();
      if (e.code === 'Escape' && screen === 'play') toSelect();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, toSelect, toggleMute]);

  const playing = screen === 'play';

  return (
    <div className="app">
      <GameCanvas
        key={playing ? `play-${run}` : 'demo'}
        mode={playing ? 'play' : 'demo'}
        agent={agent}
        onEnd={setResult}
        matchRef={matchRef}
      />
      {screen === 'title' && <TitleScreen onPlay={toSelect} />}
      {screen === 'select' && <AgentSelect selected={agent} onSelect={pickAgent} onFight={fight} onBack={toTitle} />}
      {playing && <BuyPhase matchRef={matchRef} />}
      {playing && result && <ResultOverlay result={result} onRematch={fight} onChange={toSelect} />}
      <button className="mute" onClick={toggleMute} title="Sound on/off (M)" aria-label="Toggle sound">
        {muted ? '🔇' : '🔊'}
      </button>
    </div>
  );
}
