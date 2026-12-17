import type { GameConfig, GameResult, GameSnapshot, PlayerState, TurnEntry } from '../types';
import { rollDice } from './dice';
import { formatAmount } from '../utils/format';

const MAX_TURNS = 10_000;

function leftOf(index: number, total: number): number {
  return (index - 1 + total) % total;
}

function rightOf(index: number, total: number): number {
  return (index + 1) % total;
}

function cloneSnapshot(players: PlayerState[], pot: number): GameSnapshot {
  return {
    players: players.map((p) => ({ ...p })),
    pot,
  };
}

export function simulateGame(
  config: GameConfig,
  rng: () => number = Math.random
): GameResult {
  const { players: playerConfigs, chipsPerPlayer, startingPot, currencyMode } = config;
  const n = playerConfigs.length;
  const one = formatAmount(1, currencyMode);

  const players: PlayerState[] = playerConfigs.map((p) => ({
    id: p.id,
    name: p.name,
    chips: chipsPerPlayer,
  }));
  let pot = startingPot;

  const turns: TurnEntry[] = [];
  let currentIndex = 0;
  let turnNumber = 0;

  while (turnNumber < MAX_TURNS) {
    const active = players[currentIndex];
    const diceCount = Math.min(active.chips, 3);
    turnNumber++;

    if (diceCount === 0) {
      turns.push({
        turnNumber,
        playerId: active.id,
        playerName: active.name,
        diceCount: 0,
        rolls: [{ face: 'dot', description: 'Skipped — no chips' }],
        snapshotAfter: cloneSnapshot(players, pot),
      });
    } else {
      const faces = rollDice(diceCount, rng);
      const rolls = faces.map((face) => {
        let description: string;

        if (face === 'L') {
          const leftPlayer = players[leftOf(currentIndex, n)];
          active.chips -= 1;
          leftPlayer.chips += 1;
          description = `L → passed ${one} to ${leftPlayer.name}`;
        } else if (face === 'R') {
          const rightPlayer = players[rightOf(currentIndex, n)];
          active.chips -= 1;
          rightPlayer.chips += 1;
          description = `R → passed ${one} to ${rightPlayer.name}`;
        } else if (face === 'C') {
          active.chips -= 1;
          pot += 1;
          description = `C → put ${one} in the pot`;
        } else {
          description = `· → kept ${one}`;
        }

        return { face, description };
      });

      turns.push({
        turnNumber,
        playerId: active.id,
        playerName: active.name,
        diceCount,
        rolls,
        snapshotAfter: cloneSnapshot(players, pot),
      });
    }

    const activePlayers = players.filter((p) => p.chips > 0);
    if (activePlayers.length === 1) {
      const winner = activePlayers[0];
      return {
        config,
        turns,
        winnerId: winner.id,
        winnerName: winner.name,
        finalPot: pot,
      };
    }

    currentIndex = (currentIndex + 1) % n;
  }

  throw new Error('Game exceeded maximum turn limit — possible infinite loop.');
}
