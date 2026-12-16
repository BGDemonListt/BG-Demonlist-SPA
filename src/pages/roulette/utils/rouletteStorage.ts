import {
  LIST_TIER_RANGES,
  ROULETTE_STORAGE_KEY,
  ROULETTE_TOTAL_ROUNDS,
} from '../../../constants';
import { ListTier, type IDemonSummary } from '../../../types';
import type {
  IRouletteSavedState,
  IRouletteSettings,
} from '../types/roulette.types';

export const WHEEL_LANDING_INDEX = 22;
const WHEEL_STRIP_LENGTH = 30;

export const DEFAULT_ROULETTE_SETTINGS: IRouletteSettings = {
  tiers: {
    [ListTier.MAIN]: true,
    [ListTier.EXTENDED]: true,
    [ListTier.BEGINNER]: true,
  },
  skipAnimation: false,
};

export const INITIAL_ROULETTE_STATE: IRouletteSavedState = {
  version: 2,
  settings: DEFAULT_ROULETTE_SETTINGS,
  currentPercent: 1,
  activeDemon: null,
  queue: [],
  history: [],
  status: 'idle',
};

export function getDemonTier(position: number): ListTier {
  if (position <= LIST_TIER_RANGES.MAIN.max) return ListTier.MAIN;
  if (position <= LIST_TIER_RANGES.EXTENDED.max) return ListTier.EXTENDED;
  return ListTier.BEGINNER;
}

export function filterDemonsByTiers(
  demons: IDemonSummary[],
  tiers: Record<ListTier, boolean>,
): IDemonSummary[] {
  return demons.filter((d) => tiers[getDemonTier(d.position)]);
}

export function shuffleDemons(demons: IDemonSummary[]): IDemonSummary[] {
  const arr = [...demons];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildWheelStrip(
  pool: IDemonSummary[],
  winner: IDemonSummary,
): IDemonSummary[] {
  const source = pool.length > 0 ? pool : [winner];
  const strip: IDemonSummary[] = [];
  for (let i = 0; i < WHEEL_STRIP_LENGTH; i += 1) {
    strip.push(
      i === WHEEL_LANDING_INDEX
        ? winner
        : source[Math.floor(Math.random() * source.length)],
    );
  }
  return strip;
}

export function parseRouletteState(raw: string): IRouletteSavedState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<IRouletteSavedState>;
    if (
      parsed?.version === 2 &&
      typeof parsed.currentPercent === 'number' &&
      Array.isArray(parsed.history) &&
      Array.isArray(parsed.queue)
    ) {
      let activeDemon = parsed.activeDemon ?? null;
      let queue = parsed.queue;
      let status = parsed.status ?? (activeDemon ? 'active' : 'idle');

      // Recover from any legacy/interrupted save where status was 'active' without an activeDemon
      if (status === 'active' && !activeDemon) {
        if (queue.length > 0) {
          [activeDemon, ...queue] = queue;
        } else {
          status = 'idle';
        }
      }

      return {
        version: 2,
        settings: {
          tiers: {
            ...DEFAULT_ROULETTE_SETTINGS.tiers,
            ...parsed.settings?.tiers,
          },
          skipAnimation: Boolean(parsed.settings?.skipAnimation),
        },
        currentPercent: Math.min(
          ROULETTE_TOTAL_ROUNDS,
          Math.max(1, Math.floor(parsed.currentPercent)),
        ),
        activeDemon,
        queue,
        history: parsed.history,
        status,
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
    // Ignore storage quota errors
  }
}
