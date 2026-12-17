import { useState } from 'react';
import type { GameResult } from './types';
import { SetupScreen } from './components/SetupScreen/SetupScreen';
import { ResultsScreen } from './components/ResultsScreen/ResultsScreen';
import styles from './App.module.css';

type Screen = 'setup' | 'results';

export default function App() {
  const [screen, setScreen] = useState<Screen>('setup');
  const [result, setResult] = useState<GameResult | null>(null);

  function handleSimulate(r: GameResult) {
    setResult(r);
    setScreen('results');
    window.scrollTo(0, 0);
  }

  function handleReset() {
    setScreen('setup');
    window.scrollTo(0, 0);
  }

  return (
    <div className={styles.app}>
      {screen === 'setup' && <SetupScreen onSimulate={handleSimulate} />}
      {screen === 'results' && result && (
        <ResultsScreen result={result} onReset={handleReset} />
      )}
    </div>
  );
}
