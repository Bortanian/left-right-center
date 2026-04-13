import { useRef, useState } from 'react';
import type { CurrencyMode, GameConfig, GameResult } from '../../types';
import { simulateGame } from '../../game/engine';
import { unitLabel } from '../../utils/format';
import styles from './SetupScreen.module.css';

interface SetupScreenProps {
  onSimulate: (result: GameResult) => void;
}

function generateId(): string {
  return crypto.randomUUID();
}

function defaultName(index: number): string {
  const defaults = ['Alice', 'Bob', 'Charlie', 'Dave', 'Eve', 'Frank', 'Grace', 'Hank'];
  return defaults[index] ?? `Player ${index + 1}`;
}

export function SetupScreen({ onSimulate }: SetupScreenProps) {
  const [playerCount, setPlayerCount] = useState(4);
  const [playerNames, setPlayerNames] = useState<string[]>(() =>
    Array.from({ length: 4 }, (_, i) => defaultName(i))
  );
  const [chipsPerPlayer, setChipsPerPlayer] = useState(3);
  const [currencyMode, setCurrencyMode] = useState<CurrencyMode>('chips');
  const [startingPot, setStartingPot] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const nameCacheRef = useRef<string[]>(Array.from({ length: 4 }, (_, i) => defaultName(i)));

  function handlePlayerCountChange(value: number) {
    const clamped = Math.max(2, Math.min(10, value));
    // Save current names into cache
    nameCacheRef.current = [...playerNames];
    // Expand cache if needed
    while (nameCacheRef.current.length < clamped) {
      nameCacheRef.current.push(defaultName(nameCacheRef.current.length));
    }
    setPlayerCount(clamped);
    setPlayerNames(nameCacheRef.current.slice(0, clamped));
  }

  function handleNameChange(index: number, value: string) {
    const updated = [...playerNames];
    updated[index] = value;
    nameCacheRef.current[index] = value;
    setPlayerNames(updated);
  }

  const isValid =
    playerCount >= 2 &&
    playerNames.slice(0, playerCount).every((n) => n.trim().length > 0) &&
    chipsPerPlayer >= 1 &&
    startingPot >= 0;

  function handleSimulate() {
    setError(null);
    try {
      const config: GameConfig = {
        players: playerNames.slice(0, playerCount).map((name) => ({
          id: generateId(),
          name: name.trim(),
        })),
        chipsPerPlayer,
        currencyMode,
        startingPot,
      };
      const result = simulateGame(config);
      onSimulate(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed.');
    }
  }

  const unit = unitLabel(currencyMode);
  const isUsd = currencyMode === 'usd';

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Left · Right · Center</h1>
      <p className={styles.subtitle}>Configure your game and simulate!</p>

      <div className={styles.card}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Game Options</h2>

          <div className={styles.row}>
            <label className={styles.label} htmlFor="currency-mode">
              Currency
            </label>
            <div className={styles.toggle}>
              <button
                type="button"
                className={`${styles.toggleBtn} ${currencyMode === 'chips' ? styles.toggleActive : ''}`}
                onClick={() => setCurrencyMode('chips')}
              >
                Chips
              </button>
              <button
                type="button"
                className={`${styles.toggleBtn} ${currencyMode === 'usd' ? styles.toggleActive : ''}`}
                onClick={() => setCurrencyMode('usd')}
              >
                USD ($)
              </button>
            </div>
          </div>

          <div className={styles.row}>
            <label className={styles.label} htmlFor="chips-per-player">
              {isUsd ? 'Starting dollars per player' : 'Starting chips per player'}
            </label>
            <input
              id="chips-per-player"
              className={styles.input}
              type="number"
              min={1}
              max={100}
              value={chipsPerPlayer}
              onChange={(e) => setChipsPerPlayer(Math.max(1, parseInt(e.target.value, 10) || 1))}
            />
          </div>

          <div className={styles.row}>
            <label className={styles.label} htmlFor="starting-pot">
              {isUsd ? 'Starting pot ($)' : 'Starting pot (chips)'}
            </label>
            <input
              id="starting-pot"
              className={styles.input}
              type="number"
              min={0}
              max={1000}
              value={startingPot}
              onChange={(e) => setStartingPot(Math.max(0, parseInt(e.target.value, 10) || 0))}
            />
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Players</h2>

          <div className={styles.row}>
            <label className={styles.label} htmlFor="player-count">
              Number of players
            </label>
            <input
              id="player-count"
              className={styles.input}
              type="number"
              min={2}
              max={10}
              value={playerCount}
              onChange={(e) => handlePlayerCountChange(parseInt(e.target.value, 10) || 2)}
            />
          </div>

          <div className={styles.playerGrid}>
            {Array.from({ length: playerCount }, (_, i) => (
              <div key={i} className={styles.playerRow}>
                <span className={styles.playerIndex}>P{i + 1}</span>
                <input
                  className={`${styles.input} ${styles.nameInput}`}
                  type="text"
                  placeholder={`Player ${i + 1} name`}
                  value={playerNames[i] ?? ''}
                  onChange={(e) => handleNameChange(i, e.target.value)}
                  maxLength={24}
                />
                <span className={styles.startingAmount}>
                  {isUsd ? `$${chipsPerPlayer}` : `${chipsPerPlayer} ${unit.toLowerCase()}`}
                </span>
              </div>
            ))}
          </div>
        </section>

        {error && <p className={styles.error}>{error}</p>}

        <button
          className={styles.simulateBtn}
          type="button"
          disabled={!isValid}
          onClick={handleSimulate}
        >
          Simulate Game
        </button>
      </div>
    </div>
  );
}
