import type { DieFace } from '../types';

const FACES: DieFace[] = ['L', 'R', 'C', 'dot', 'dot', 'dot'];

export function rollDie(rng: () => number = Math.random): DieFace {
  return FACES[Math.floor(rng() * 6)];
}

export function rollDice(count: number, rng: () => number = Math.random): DieFace[] {
  return Array.from({ length: count }, () => rollDie(rng));
}
