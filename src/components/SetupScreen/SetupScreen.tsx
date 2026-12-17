import { useRef, useState } from 'react';
import type { CurrencyMode, GameConfig, GameResult } from '../../types';
import { simulateGame } from '../../game/engine';
import styles from './SetupScreen.module.css';

interface SetupScreenProps {
  onSimulate: (result: GameResult) => void;
}

// crypto.randomUUID() only exists in secure contexts (HTTPS / localhost), so it
// throws when the dev server is opened on a phone over a LAN IP. IDs only need
// to be unique within one game, so a counter is enough.
let nextId = 0;
function generateId(): string {
  nextId += 1;
  return `player-${nextId}`;
}

function defaultName(index: number): string {
  const defaults = ['Alice', 'Bob', 'Charlie', 'Dave', 'Eve', 'Frank', 'Grace', 'Hank', 'Ivy', 'Jake'];
  return defaults[index] ?? `Player ${index + 1}`;
}

const PLAYER_COUNTS = [2, 3, 4, 5, 6, 7, 8, 9, 10];
const CHIPS_OPTIONS = Array.from({ length: 25 }, (_, i) => i + 1); // 1–25
const POT_OPTIONS = Array.from({ length: 26 }, (_, i) => i);       // 0–25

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
    nameCacheRef.current = [...playerNames];
    while (nameCacheRef.current.length < value) {
      nameCacheRef.current.push(defaultName(nameCacheRef.current.length));
    }
    setPlayerCount(value);
    setPlayerNames(nameCacheRef.current.slice(0, value));
  }

  function handleNameChange(index: number, value: string) {
    const updated = [...playerNames];
    updated[index] = value;
    nameCacheRef.current[index] = value;
    setPlayerNames(updated);
  }

  const isValid =
    playerNames.slice(0, playerCount).every((n) => n.trim().length > 0);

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

  const isUsd = currencyMode === 'usd';
  const unitSymbol = isUsd ? '$' : '';
  const unitSuffix = isUsd ? '' : ' chips';

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Left · Right · Center</h1>
      <p className={styles.subtitle}>Set up your game and simulate</p>

      <div className={styles.card}>
        {/* Currency toggle */}
        <div className={styles.toggleGroup}>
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

        {/* Three dropdowns in a row */}
        <div className={styles.dropdownGrid}>
          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="player-count">
              Players
            </label>
            <select
              id="player-count"
              className={styles.select}
              value={playerCount}
              onChange={(e) => handlePlayerCountChange(Number(e.target.value))}
            >
              {PLAYER_COUNTS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="chips-per-player">
              {isUsd ? 'Dollars' : 'Chips'} each
            </label>
            <select
              id="chips-per-player"
              className={styles.select}
              value={chipsPerPlayer}
              onChange={(e) => setChipsPerPlayer(Number(e.target.value))}
            >
              {CHIPS_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {unitSymbol}{n}{unitSuffix}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label className={styles.fieldLabel} htmlFor="starting-pot">
              Start pot
            </label>
            <select
              id="starting-pot"
              className={styles.select}
              value={startingPot}
              onChange={(e) => setStartingPot(Number(e.target.value))}
            >
              {POT_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {unitSymbol}{n}{unitSuffix}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Player name inputs */}
        <div className={styles.playerGrid}>
          {Array.from({ length: playerCount }, (_, i) => (
            <div key={i} className={styles.playerRow}>
              <span className={styles.playerIndex}>{i + 1}</span>
              <input
                className={styles.nameInput}
                type="text"
                placeholder={`Player ${i + 1}`}
                value={playerNames[i] ?? ''}
                onChange={(e) => handleNameChange(i, e.target.value)}
                maxLength={24}
                autoComplete="off"
              />
            </div>
          ))}
        </div>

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
