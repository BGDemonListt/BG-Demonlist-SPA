import { ROULETTE_STORAGE_KEY, ROULETTE_TOTAL_ROUNDS } from '../../../constants';
import type { IDemonSummary } from '../../../types';
import type { IRouletteSavedState } from '../types/roulette.types';

export const WHEEL_LANDING_INDEX = 22;
const WHEEL_STRIP_LENGTH = 30;

export const INITIAL_ROULETTE_STATE: IRouletteSavedState = {
  version: 1,
  currentPercent: 1,
  activeDemon: null,
  completedRounds: [],
  status: 'idle',
};

export function parseRouletteState(raw: string): IRouletteSavedState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<IRouletteSavedState>;
    if (
      parsed &&
      parsed.version === 1 &&
      typeof parsed.currentPercent === 'number' &&
      Array.isArray(parsed.completedRounds)
    ) {
      return {
        version: 1,
        currentPercent: Math.min(
          ROULETTE_TOTAL_ROUNDS,
          Math.max(1, Math.floor(parsed.currentPercent)),
        ),
        activeDemon: parsed.activeDemon ?? null,
        completedRounds: parsed.completedRounds,
        status: parsed.status ?? (parsed.activeDemon ? 'active' : 'idle'),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function loadRouletteState(): IRouletteSavedState {
  try {
    const raw = window.localStorage.getItem(ROULETTE_STORAGE_KEY);
    if (!raw) return INITIAL_ROULETTE_STATE;
    return parseRouletteState(raw) ?? INITIAL_ROULETTE_STATE;
  } catch {
    return INITIAL_ROULETTE_STATE;
  }
}

export function saveRouletteState(state: IRouletteSavedState): void {
  try {
    window.localStorage.setItem(ROULETTE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function buildWheelStrip(
  pool: IDemonSummary[],
  winner: IDemonSummary,
): IDemonSummary[] {
  const strip: IDemonSummary[] = [];
  for (let i = 0; i < WHEEL_STRIP_LENGTH; i += 1) {
    strip.push(
      i === WHEEL_LANDING_INDEX
        ? winner
        : pool[Math.floor(Math.random() * pool.length)],
    );
  }
  return strip;
}
