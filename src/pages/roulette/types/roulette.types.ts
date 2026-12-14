import type { IDemonSummary } from '../../../types';

export interface IRouletteCompletedRound {
  round: number;
  targetPercent: number;
  achievedPercent: number;
  demon: IDemonSummary;
  completedAt: string;
}

export type RouletteStatus = 'idle' | 'active' | 'won' | 'gave_up';

export interface IRouletteSavedState {
  version: 1;
  currentPercent: number;
  activeDemon: IDemonSummary | null;
  completedRounds: IRouletteCompletedRound[];
  status: RouletteStatus;
}
