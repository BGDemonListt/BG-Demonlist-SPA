import type {
  IDemonSummary,
  IPlayerDetails,
  IPlayerSummary,
} from '../../../types';
import type { SimulationMetrics } from '../types/calculator.types';
import { countDemonsByTier, roundPoints } from './demonTiers';
import { computeStandingsAndRank } from './standings';

export function calculateSimulationMetrics(params: {
  simulatedDemons: IDemonSummary[];
  loadedProfile: IPlayerDetails | null;
  baselineOffset: number;
  mapPackBonusPoints: number;
  rankedPlayers: IPlayerSummary[];
  customProfileName: string;
}): SimulationMetrics {
  const {
    simulatedDemons,
    loadedProfile,
    baselineOffset,
    mapPackBonusPoints,
    rankedPlayers,
    customProfileName,
  } = params;

  const demonsPointsSum = simulatedDemons.reduce(
    (sum, demon) => sum + demon.points,
    0,
  );
  const projectedPoints = Math.max(
    0,
    roundPoints(baselineOffset + demonsPointsSum + mapPackBonusPoints),
  );

  const sortedDemons = [...simulatedDemons].sort(
    (a, b) => a.position - b.position,
  );
  const hardestDemon = sortedDemons[0] ?? null;

  const originalHardestPos = loadedProfile?.hardestDemon?.position ?? null;
  const isNewHardest = Boolean(
    loadedProfile &&
      hardestDemon &&
      (originalHardestPos === null ||
        hardestDemon.position < originalHardestPos),
  );

  const tierCounts = countDemonsByTier(sortedDemons);

  const {
    projectedRank,
    totalRankedPlayers,
    nextRankGap,
    standingsWindow,
  } = computeStandingsAndRank({
    projectedPoints,
    loadedProfile,
    rankedPlayers,
    customProfileName,
  });

  const pointsDelta = loadedProfile
    ? roundPoints(projectedPoints - loadedProfile.points)
    : null;

  const rankDelta =
    loadedProfile &&
    loadedProfile.position !== null &&
    projectedRank !== null
      ? loadedProfile.position - projectedRank
      : null;

  const completionsDelta = loadedProfile
    ? sortedDemons.length - loadedProfile.completedDemons.length
    : null;

  return {
    projectedPoints,
    pointsDelta,
    projectedRank,
    rankDelta,
    hardestDemon,
    isNewHardest,
    completionsCount: sortedDemons.length,
    completionsDelta,
    tierCounts,
    totalRankedPlayers,
    nextRankGap,
    standingsWindow,
  };
}
