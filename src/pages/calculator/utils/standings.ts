import type { IPlayerDetails, IPlayerSummary } from '../../../types';
import type { NextRankGap, StandingEntry } from '../types/calculator.types';
import { roundPoints } from './demonTiers';

export interface StandingsComputationResult {
  projectedRank: number | null;
  totalRankedPlayers: number;
  nextRankGap: NextRankGap | null;
  standingsWindow: StandingEntry[];
}

export function computeStandingsAndRank(params: {
  projectedPoints: number;
  loadedProfile: IPlayerDetails | null;
  rankedPlayers: IPlayerSummary[];
  customProfileName: string;
}): StandingsComputationResult {
  const { projectedPoints, loadedProfile, rankedPlayers, customProfileName } =
    params;

  const activeRankedPlayers = rankedPlayers
    .filter((player) => player.points > 0)
    .sort((a, b) => b.points - a.points);

  const comparisonPool = loadedProfile
    ? activeRankedPlayers.filter((player) => player.id !== loadedProfile.id)
    : activeRankedPlayers;

  const totalRankedPlayers =
    comparisonPool.length + (projectedPoints > 0 ? 1 : 0);

  if (projectedPoints <= 0) {
    return {
      projectedRank: null,
      totalRankedPlayers,
      nextRankGap: null,
      standingsWindow: [],
    };
  }

  const abovePlayers = comparisonPool.filter(
    (player) => player.points > projectedPoints,
  );
  const belowPlayers = comparisonPool.filter(
    (player) => player.points <= projectedPoints,
  );

  const projectedRank = abovePlayers.length + 1;

  const nextRankGap: NextRankGap | null =
    abovePlayers.length > 0
      ? {
          player: abovePlayers[abovePlayers.length - 1],
          rank: abovePlayers.length,
          pointsNeeded: roundPoints(
            Math.max(
              0.01,
              abovePlayers[abovePlayers.length - 1].points - projectedPoints,
            ),
          ),
        }
      : null;

  const aboveSlice = abovePlayers.slice(-2);
  const aboveStartRank = projectedRank - aboveSlice.length;
  const belowSlice = belowPlayers.slice(0, 2);

  const standingsWindow: StandingEntry[] = [
    ...aboveSlice.map((player, idx) => ({
      key: player.id,
      rank: aboveStartRank + idx,
      name: player.name,
      points: player.points,
      region: player.region,
      playerId: player.id,
      isSimulated: false,
    })),
    {
      key: 'simulated-profile-row',
      rank: projectedRank,
      name: loadedProfile?.name ?? customProfileName,
      points: projectedPoints,
      region: loadedProfile?.region ?? null,
      isSimulated: true,
    },
    ...belowSlice.map((player, idx) => ({
      key: player.id,
      rank: projectedRank + 1 + idx,
      name: player.name,
      points: player.points,
      region: player.region,
      playerId: player.id,
      isSimulated: false,
    })),
  ];

  return {
    projectedRank,
    totalRankedPlayers,
    nextRankGap,
    standingsWindow,
  };
}
