import { useState } from 'react';
import type { CurrencyMode, TurnEntry } from '../../types';
import { DiceFace } from '../shared/DiceFace';
import { RollingDie, ROLL_DURATION_MS } from '../shared/RollingDie';
import { formatAmount, formatPot } from '../../utils/format';
import styles from './TurnLog.module.css';

const ROLL_STAGGER_MS = 150;

interface TurnLogProps {
  turns: TurnEntry[];
  currencyMode: CurrencyMode;
}

function TurnRow({
  entry,
  currencyMode,
  expanded,
  animate,
  onToggle,
}: {
  entry: TurnEntry;
  currencyMode: CurrencyMode;
  expanded: boolean;
  animate: boolean;
  onToggle: (turnNumber: number) => void;
}) {
  const skipped = entry.diceCount === 0;

  return (
    <div className={`${styles.turn} ${skipped ? styles.turnSkipped : ''}`}>
      <button
        type="button"
        className={styles.turnHeader}
        onClick={() => onToggle(entry.turnNumber)}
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
              {entry.rolls.map((r, i) => {
                const delayMs = i * ROLL_STAGGER_MS;
                return (
                  <div key={i} className={styles.rollItem}>
                    {animate ? (
                      <RollingDie face={r.face} delayMs={delayMs} />
                    ) : (
                      <DiceFace face={r.face} />
                    )}
                    <span
                      className={`${styles.rollDesc} ${animate ? styles.rollDescReveal : ''}`}
                      style={animate ? { animationDelay: `${delayMs + ROLL_DURATION_MS}ms` } : undefined}
                    >
                      {r.description}
                    </span>
                  </div>
                );
              })}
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
  const [expandedTurns, setExpandedTurns] = useState<ReadonlySet<number>>(() => new Set());
  // The turn most recently opened on its own; only it plays the dice animation,
  // so "Expand all" doesn't set off every turn at once.
  const [rollingTurn, setRollingTurn] = useState<number | null>(null);

  if (turns.length === 0) return null;

  const allExpanded = expandedTurns.size === turns.length;

  function toggleTurn(turnNumber: number) {
    setRollingTurn(expandedTurns.has(turnNumber) ? null : turnNumber);
    setExpandedTurns((prev) => {
      const next = new Set(prev);
      if (next.has(turnNumber)) next.delete(turnNumber);
      else next.add(turnNumber);
      return next;
    });
  }

  function toggleAll() {
    setRollingTurn(null);
    setExpandedTurns(allExpanded ? new Set() : new Set(turns.map((t) => t.turnNumber)));
  }

  return (
    <div className={styles.container}>
      <div className={styles.logHeader}>
        <h2 className={styles.logTitle}>Turn-by-Turn Log</h2>
        <button
          type="button"
          className={styles.expandAllBtn}
          onClick={toggleAll}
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
            expanded={expandedTurns.has(entry.turnNumber)}
            animate={rollingTurn === entry.turnNumber}
            onToggle={toggleTurn}
          />
        ))}
      </div>
    </div>
  );
}
