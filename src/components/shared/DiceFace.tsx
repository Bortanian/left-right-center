import type { DieFace } from '../../types';
import styles from './DiceFace.module.css';

interface DiceFaceProps {
  face: DieFace;
}

export function DiceFace({ face }: DiceFaceProps) {
  const label = face === 'dot' ? '·' : face;
  return (
    <span className={`${styles.face} ${styles[`face_${face}`]}`}>
      {label}
    </span>
  );
}
