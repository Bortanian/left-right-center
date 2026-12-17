import { describe, expect, it } from 'vitest';
import type { DieFace, GameConfig } from '../types';
import { rollDie } from './dice';
import { simulateGame } from './engine';

// rng values that make rollDie() return each face (index = floor(v * 6)).
const FACE_RNG: Record<DieFace, number> = { L: 0, R: 1 / 6, C: 2 / 6, dot: 3 / 6 };

/** An rng that yields the given faces in order, then seeded random rolls. */
function scripted(faces: DieFace[]): () => number {
  let i = 0;
  const rest = seeded(42);
  return () => (i < faces.length ? FACE_RNG[faces[i++]] : rest());
}

/** Deterministic pseudo-random rng (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function config(names: string[], overrides: Partial<GameConfig> = {}): GameConfig {
  return {
    players: names.map((name, i) => ({ id: `p${i}`, name })),
    chipsPerPlayer: 3,
    currencyMode: 'chips',
    startingPot: 0,
    ...overrides,
  };
}

describe('rollDie', () => {
  it('has one L, one R, one C and three dots', () => {
    const faces = [0, 1, 2, 3, 4, 5].map((k) => rollDie(() => k / 6));
    expect(faces).toEqual(['L', 'R', 'C', 'dot', 'dot', 'dot']);
  });
});

describe('simulateGame', () => {
  it('moves chips left, right and to the center', () => {
    // A (index 0) rolls L, R, C: left of 0 is C (index 2), right is B (index 1).
    const result = simulateGame(config(['A', 'B', 'C']), scripted(['L', 'R', 'C']));
    const first = result.turns[0];
    expect(first.playerName).toBe('A');
    expect(first.diceCount).toBe(3);
    expect(first.snapshotAfter.players.map((p) => p.chips)).toEqual([0, 4, 4]);
    expect(first.snapshotAfter.pot).toBe(1);
    expect(first.rolls.map((r) => r.description)).toEqual([
      'L → passed 1 chip to C',
      'R → passed 1 chip to B',
      'C → put 1 chip in the pot',
    ]);
  });

  it('rolls one die per chip, at most three', () => {
    const result = simulateGame(config(['A', 'B'], { chipsPerPlayer: 1 }), scripted(['dot', 'C']));
    expect(result.turns[0].diceCount).toBe(1);
    expect(result.turns[1].diceCount).toBe(1);
    expect(result.winnerName).toBe('A');
    expect(result.finalPot).toBe(1);
  });

  it('skips players with no chips but keeps them in the game', () => {
    // A puts all 3 in the pot; B then passes 1 chip to its left, which is A.
    const result = simulateGame(config(['A', 'B', 'C']), scripted(['C', 'C', 'C', 'L', 'dot', 'dot']));
    expect(result.turns[0].snapshotAfter.players[0].chips).toBe(0);
    expect(result.turns[1].snapshotAfter.players[0].chips).toBe(1);
  });

  it('records a skipped turn for a player with no chips', () => {
    // A puts all 3 in the pot; B and C roll all dots, so A has nothing on turn 4.
    const dots: DieFace[] = ['dot', 'dot', 'dot', 'dot', 'dot', 'dot'];
    const result = simulateGame(config(['A', 'B', 'C']), scripted(['C', 'C', 'C', ...dots]));
    const fourth = result.turns[3];
    expect(fourth.playerName).toBe('A');
    expect(fourth.diceCount).toBe(0);
    expect(fourth.rolls[0].description).toBe('Skipped — no chips');
  });

  it('formats descriptions in dollars when in USD mode', () => {
    const result = simulateGame(
      config(['A', 'B'], { currencyMode: 'usd' }),
      scripted(['C', 'dot', 'dot']),
    );
    expect(result.turns[0].rolls.map((r) => r.description)).toEqual([
      'C → put $1 in the pot',
      '· → kept $1',
      '· → kept $1',
    ]);
  });

  it('includes the starting pot in the final pot', () => {
    const result = simulateGame(config(['A', 'B'], { chipsPerPlayer: 1, startingPot: 10 }), scripted(['C']));
    expect(result.finalPot).toBe(11);
    expect(result.winnerName).toBe('B');
  });

  it('conserves chips and ends with exactly one player holding chips', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const players = 2 + (seed % 9);
      const cfg = config(
        Array.from({ length: players }, (_, i) => `P${i}`),
        { chipsPerPlayer: 1 + (seed % 5), startingPot: seed % 4 },
      );
      const total = players * cfg.chipsPerPlayer + cfg.startingPot;
      const result = simulateGame(cfg, seeded(seed));

      for (const turn of result.turns) {
        const sum = turn.snapshotAfter.players.reduce((s, p) => s + p.chips, 0) + turn.snapshotAfter.pot;
        expect(sum).toBe(total);
        expect(turn.snapshotAfter.players.every((p) => p.chips >= 0)).toBe(true);
      }

      const final = result.turns[result.turns.length - 1].snapshotAfter;
      const holders = final.players.filter((p) => p.chips > 0);
      expect(holders).toHaveLength(1);
      expect(holders[0].id).toBe(result.winnerId);
      expect(result.finalPot).toBe(final.pot);
    }
  });
});
