export type DieFace = 'L' | 'R' | 'C' | 'dot';
export type CurrencyMode = 'chips' | 'usd';

export interface PlayerConfig {
  id: string;
  name: string;
}

export interface GameConfig {
  players: PlayerConfig[];
  chipsPerPlayer: number;
  currencyMode: CurrencyMode;
  startingPot: number;
}

export interface PlayerState {
  id: string;
  name: string;
  chips: number;
}

export interface GameSnapshot {
  players: PlayerState[];
  pot: number;
}

export interface RollResult {
  face: DieFace;
  description: string;
}

export interface TurnEntry {
  turnNumber: number;
  playerId: string;
  playerName: string;
  diceCount: number;
  rolls: RollResult[];
  snapshotAfter: GameSnapshot;
}

export interface GameResult {
  config: GameConfig;
  turns: TurnEntry[];
  winnerId: string;
  winnerName: string;
  finalPot: number;
}
