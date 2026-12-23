import { LIST_TIER_RANGES } from '../../../constants';
import {
  ListTier,
  type IDemonSummary,
  type IPlayerDetails,
} from '../../../types';
import type { DeltaTone, TierBreakdown } from '../types/calculator.types';

export function roundPoints(value: number): number {
  return Math.round(value * 100) / 100;
}

export function getDeltaTone(value: number): DeltaTone {
  if (value > 0) return 'positive';
  if (value < 0) return 'negative';
  return 'neutral';
}

export function getDemonTier(position: number): ListTier {
  if (position <= LIST_TIER_RANGES.MAIN.max) return ListTier.MAIN;
  if (position <= LIST_TIER_RANGES.EXTENDED.max) return ListTier.EXTENDED;
  return ListTier.BEGINNER;
}

export function countDemonsByTier(demons: IDemonSummary[]): TierBreakdown {
  const counts: TierBreakdown = { main: 0, extended: 0, beginner: 0 };
  for (const demon of demons) {
    counts[getDemonTier(demon.position)] += 1;
  }
  return counts;
}

export function computeProfileBaselineOffset(player: IPlayerDetails, mapPackBonusPoints: number): number {
  const completedPointsSum = player.completedDemons.reduce(
    (sum, demon) => sum + demon.points,
    0,
  );
  const diff = roundPoints(player.points - completedPointsSum - mapPackBonusPoints);
  return diff > 0.01 ? diff : 0;
}
