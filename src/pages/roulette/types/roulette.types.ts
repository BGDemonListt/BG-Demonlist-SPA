import type { IDemonSummary, ListTier } from '../../../types';

export interface IRouletteHistoryEntry {
  round: number;
  targetPercent: number;
  achievedPercent: number;
  skipped: boolean;
  demon: IDemonSummary;
  completedAt: string;
}

export interface IRouletteSettings {
  tiers: Record<ListTier, boolean>;
  skipAnimation: boolean;
}

export type RouletteStatus = 'idle' | 'active' | 'won' | 'gave_up';

export interface IRouletteSavedState {
  version: 2;
  settings: IRouletteSettings;
  currentPercent: number;
  activeDemon: IDemonSummary | null;
  queue: IDemonSummary[];
  history: IRouletteHistoryEntry[];
  status: RouletteStatus;
}
