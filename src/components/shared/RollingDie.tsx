import { useEffect, useState } from 'react';
import type { DieFace } from '../../types';
import { DiceFace } from './DiceFace';
import styles from './RollingDie.module.css';

const ALL_FACES: DieFace[] = ['L', 'R', 'C', 'dot'];
const FLICKER_MS = 70;
export const ROLL_DURATION_MS = 600;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

interface RollingDieProps {
  /** The face the die lands on. */
  face: DieFace;
  /** Wait this long before the die starts tumbling. */
  delayMs?: number;
}

/**
 * A die that tumbles through random faces when it mounts, then lands on
 * `face`. Purely visual: the result is already decided by the engine.
 */
export function RollingDie({ face, delayMs = 0 }: RollingDieProps) {
  const [rolling, setRolling] = useState(() => !prefersReducedMotion());
  const [shown, setShown] = useState<DieFace>(face);

  useEffect(() => {
    if (!rolling) return;
    let flicker: number | undefined;
    const start = window.setTimeout(() => {
      flicker = window.setInterval(() => {
        setShown(ALL_FACES[Math.floor(Math.random() * ALL_FACES.length)]);
      }, FLICKER_MS);
    }, delayMs);
    const land = window.setTimeout(() => {
      window.clearInterval(flicker);
      setShown(face);
      setRolling(false);
    }, delayMs + ROLL_DURATION_MS);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(land);
      window.clearInterval(flicker);
    };
  }, [rolling, face, delayMs]);

  return (
    <span
      className={`${styles.die} ${rolling ? styles.rolling : styles.landed}`}
      style={rolling ? { animationDelay: `${delayMs}ms` } : undefined}
      aria-hidden={rolling}
    >
      <DiceFace face={rolling ? shown : face} />
    </span>
  );
}
