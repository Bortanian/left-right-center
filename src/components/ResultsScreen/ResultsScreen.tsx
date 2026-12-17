import { useEffect, useRef, useState } from 'react';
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

  // Show the condensed sticky bar once the full banner + button scroll away.
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      setHeroVisible(entry.isIntersecting);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={styles.container}>
      <div
        className={`${styles.stickyBar} ${heroVisible ? '' : styles.stickyBarVisible}`}
        aria-hidden={heroVisible}
        inert={heroVisible}
      >
        <div className={styles.stickyWinner}>
          <span className={styles.stickyLabel}>Winner</span>
          <span className={styles.stickyName}>{winnerName}</span>
          <span className={styles.stickyPot}>{formatAmount(finalPot, currencyMode)}</span>
        </div>
        <button type="button" className={styles.stickyBtn} onClick={onReset}>
          Play Again
        </button>
      </div>

      <h1 className={styles.title}>Left · Right · Center</h1>

      <div ref={heroRef} className={styles.hero}>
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
      </div>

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
