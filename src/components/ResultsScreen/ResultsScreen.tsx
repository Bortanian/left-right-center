import type { GameResult } from '../../types';
import { TurnLog } from '../TurnLog/TurnLog';
import { formatAmount } from '../../utils/format';
import styles from './ResultsScreen.module.css';

interface ResultsScreenProps {
  result: GameResult;
  onReset: () => void;
}

export function ResultsScreen({ result, onReset }: ResultsScreenProps) {
  const { config, turns, winnerName, finalPot } = result;
  const { currencyMode } = config;

  const finalSnapshot = turns[turns.length - 1]?.snapshotAfter;
  const activeTurns = turns.filter((t) => t.diceCount > 0);

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Left · Right · Center</h1>

      <div className={styles.winnerBanner}>
        <div className={styles.winnerLabel}>Winner</div>
        <div className={styles.winnerName}>{winnerName}</div>
        <div className={styles.winnerPot}>
          takes the pot of{' '}
          <strong>{formatAmount(finalPot, currencyMode)}</strong>
        </div>
      </div>

      <button type="button" className={styles.resetBtn} onClick={onReset}>
        Play Again
      </button>

      <div className={styles.card}>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Final Standings</h2>
          <div className={styles.standingsGrid}>
            {finalSnapshot?.players.map((p) => (
              <div
                key={p.id}
                className={`${styles.standing} ${p.id === result.winnerId ? styles.standingWinner : ''}`}
              >
                <span className={styles.standingName}>{p.name}</span>
                <span className={styles.standingAmount}>
                  {formatAmount(p.chips, currencyMode)}
                </span>
                {p.id === result.winnerId && (
                  <span className={styles.winnerBadge}>Winner</span>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.statsRow}>
            <div className={styles.stat}>
              <span className={styles.statValue}>{turns.length}</span>
              <span className={styles.statLabel}>Total turns</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{activeTurns.length}</span>
              <span className={styles.statLabel}>Dice rolls</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>{config.players.length}</span>
              <span className={styles.statLabel}>Players</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.statValue}>
                {formatAmount(finalPot, currencyMode)}
              </span>
              <span className={styles.statLabel}>Final pot</span>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <TurnLog turns={turns} currencyMode={currencyMode} />
        </section>
      </div>
    </div>
  );
}
