import { useCallback, useEffect, useState } from 'react';
import GameCanvas from './components/GameCanvas.jsx';
import TitleScreen from './components/TitleScreen.jsx';
import AgentSelect from './components/AgentSelect.jsx';
import ResultOverlay from './components/ResultOverlay.jsx';

// screens: title -> select -> play (result overlay shows when the match ends)
export default function App() {
  const [screen, setScreen] = useState('title');
  const [agent, setAgent] = useState(0);
  const [run, setRun] = useState(0); // bump to start a fresh match
  const [result, setResult] = useState(null);

  const fight = useCallback(() => {
    setResult(null);
    setRun((r) => r + 1);
    setScreen('play');
  }, []);
  const toSelect = useCallback(() => {
    setResult(null);
    setScreen('select');
  }, []);
  const toTitle = useCallback(() => setScreen('title'), []);

  // Esc leaves a running match
  useEffect(() => {
    if (screen !== 'play') return undefined;
    const onKey = (e) => e.code === 'Escape' && toSelect();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, toSelect]);

  const playing = screen === 'play';

  return (
    <div className="app">
      <GameCanvas key={playing ? `play-${run}` : 'demo'} mode={playing ? 'play' : 'demo'} agent={agent} onEnd={setResult} />
      {screen === 'title' && <TitleScreen onPlay={toSelect} />}
      {screen === 'select' && <AgentSelect selected={agent} onSelect={setAgent} onFight={fight} onBack={toTitle} />}
      {playing && result && <ResultOverlay result={result} onRematch={fight} onChange={toSelect} />}
    </div>
  );
}
