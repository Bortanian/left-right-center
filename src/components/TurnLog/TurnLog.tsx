import { useState } from 'react';
import type { CurrencyMode, TurnEntry } from '../../types';
import { DiceFace } from '../shared/DiceFace';
import { formatAmount, formatPot } from '../../utils/format';
import styles from './TurnLog.module.css';

interface TurnLogProps {
  turns: TurnEntry[];
  currencyMode: CurrencyMode;
}

function TurnRow({
  entry,
  currencyMode,
  forceExpanded,
}: {
  entry: TurnEntry;
  currencyMode: CurrencyMode;
  forceExpanded: boolean;
}) {
  const [localExpanded, setLocalExpanded] = useState(false);
  const expanded = forceExpanded || localExpanded;
  const skipped = entry.diceCount === 0;

  return (
    <div className={`${styles.turn} ${skipped ? styles.turnSkipped : ''}`}>
      <button
        type="button"
        className={styles.turnHeader}
        onClick={() => setLocalExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        {/* Top line: turn number + player name + chevron */}
        <div className={styles.turnHeaderTop}>
          <span className={styles.turnNumber}>Turn {entry.turnNumber}</span>
          <span className={styles.turnPlayer}>{entry.playerName}</span>
          <span className={styles.expandIcon}>{expanded ? '▲' : '▼'}</span>
        </div>

        {/* Second line: dice or skip note */}
        {skipped ? (
          <span className={styles.turnSkipBadge}>no chips — skipped</span>
        ) : (
          <span className={styles.diceRow}>
            {entry.rolls.map((r, i) => (
              <DiceFace key={i} face={r.face} />
            ))}
          </span>
        )}
      </button>

      {expanded && (
        <div className={styles.turnBody}>
          {!skipped && (
            <div className={styles.rollList}>
              {entry.rolls.map((r, i) => (
                <div key={i} className={styles.rollItem}>
                  <DiceFace face={r.face} />
                  <span className={styles.rollDesc}>{r.description}</span>
                </div>
              ))}
            </div>
          )}

          <div className={styles.snapshot}>
            <div className={styles.snapshotTitle}>After this turn</div>
            <div className={styles.playerStates}>
              {entry.snapshotAfter.players.map((p) => (
                <div
                  key={p.id}
                  className={`${styles.playerState} ${p.id === entry.playerId ? styles.playerStateActive : ''}`}
                >
                  <span className={styles.playerStateName}>{p.name}</span>
                  <span className={styles.playerStateAmount}>
                    {formatAmount(p.chips, currencyMode)}
                  </span>
                </div>
              ))}
              <div className={`${styles.playerState} ${styles.potState}`}>
                <span className={styles.playerStateName}>Center Pot</span>
                <span className={styles.playerStateAmount}>
                  {formatPot(entry.snapshotAfter.pot, currencyMode)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TurnLog({ turns, currencyMode }: TurnLogProps) {
  const [allExpanded, setAllExpanded] = useState(false);

  if (turns.length === 0) return null;

  return (
    <div className={styles.container}>
      <div className={styles.logHeader}>
        <h2 className={styles.logTitle}>Turn-by-Turn Log</h2>
        <button
          type="button"
          className={styles.expandAllBtn}
          onClick={() => setAllExpanded((v) => !v)}
        >
          {allExpanded ? 'Collapse all' : 'Expand all'}
        </button>
      </div>
      <div className={styles.log}>
        {turns.map((entry) => (
          <TurnRow
            key={entry.turnNumber}
            entry={entry}
            currencyMode={currencyMode}
            forceExpanded={allExpanded}
          />
        ))}
      </div>
    </div>
  );
}
