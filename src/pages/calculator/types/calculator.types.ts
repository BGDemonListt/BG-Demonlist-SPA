import type {
  IDemonSummary,
  IPlayerSummary,
  IRegion,
  ListTier,
} from '../../../types';

export type TierFilter = 'all' | ListTier;
export type DeltaTone = 'positive' | 'negative' | 'neutral';

export interface TierBreakdown {
  main: number;
  extended: number;
  beginner: number;
}

export interface StandingEntry {
  key: string;
  rank: number;
  name: string;
  points: number;
  region?: IRegion | null;
  playerId?: string;
  isSimulated: boolean;
}

export interface NextRankGap {
  player: IPlayerSummary;
  rank: number;
  pointsNeeded: number;
}

export interface SimulationMetrics {
  projectedPoints: number;
  pointsDelta: number | null;
  projectedRank: number | null;
  rankDelta: number | null;
  hardestDemon: IDemonSummary | null;
  isNewHardest: boolean;
  completionsCount: number;
  completionsDelta: number | null;
  tierCounts: TierBreakdown;
  totalRankedPlayers: number;
  nextRankGap: NextRankGap | null;
  standingsWindow: StandingEntry[];
}
