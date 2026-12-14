import { ROULETTE_TOTAL_ROUNDS } from '../../../constants';
import type { IDemonSummary } from '../../../types';
import type { IRouletteHistoryEntry, IRouletteSavedState } from '../types/roulette.types';
import { shuffleDemons } from './rouletteStorage';

export function getRouletteStats(history: IRouletteHistoryEntry[]) {
  const completedCount = history.filter((h) => !h.skipped).length;
  const skippedCount = history.filter((h) => h.skipped).length;
  const highestPercent = history.reduce(
    (max, h) => (h.skipped ? max : Math.max(max, h.achievedPercent)),
    0,
  );
  return { completedCount, skippedCount, highestPercent };
}

export function computeRoundAdvance(
  state: IRouletteSavedState,
  filteredPool: IDemonSummary[],
  achievedPercent: number,
  skipped: boolean,
) {
  if (!state.activeDemon) return null;

  const clamped = Math.min(
    ROULETTE_TOTAL_ROUNDS,
    Math.max(state.currentPercent, Math.floor(achievedPercent)),
  );
  const nextHistory: IRouletteHistoryEntry[] = [
    {
      round: state.history.length + 1,
      targetPercent: state.currentPercent,
      achievedPercent: clamped,
      skipped,
      demon: state.activeDemon,
      completedAt: new Date().toISOString(),
    },
    ...state.history,
  ];
  const nextPercent = clamped + 1;
  const isWon =
    (!skipped && clamped >= ROULETTE_TOTAL_ROUNDS) ||
    nextPercent > ROULETTE_TOTAL_ROUNDS;

  if (isWon) {
    return { isWon: true as const, nextHistory };
  }

  const pool =
    state.queue.length > 0 ? state.queue : shuffleDemons(filteredPool);
  if (pool.length === 0) return null;
  const [nextDemon, ...restQueue] = pool;

  return {
    isWon: false as const,
    nextHistory,
    nextPercent,
    nextDemon,
    restQueue,
  };
}
