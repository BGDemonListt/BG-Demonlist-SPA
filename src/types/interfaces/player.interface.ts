import type { BadgeRule, BulgarianRegion, PlayerClaimStatus } from '../enums';
import type { IDemonSummary } from './demon.interface';

export interface IRegion {
  code: BulgarianRegion;
  name: string;
  nameBg?: string;
  flagPath: string;
}

export interface IBadge {
  id: string;
  code: string;
  name: string;
  description: string | null;
  iconPath?: string | null;
  color: string | null;
  rule?: BadgeRule;
  /** Optional mock/client fallback icon identifier */
  icon?: 'crown' | 'flame' | 'trophy' | 'shield' | 'star' | 'swords' | 'medal';
}

export interface IBadgeRequest {
  code: string;
  name: string;
  description?: string | null;
  iconPath?: string | null;
  color?: string | null;
}

export interface IFetchPlayersParams {
  page?: number;
  name?: string;
  region?: BulgarianRegion | null;
  pageSize?: number;
}

export interface IFetchClaimablePlayersParams {
  name?: string;
  page?: number;
  size?: number;
}

export interface IMyPlayerClaimState {
  player: IPlayerSummary | null;
  pendingClaim: IPlayerClaimRequest | null;
}

export interface IPlayerSummary {
  id: string;
  name: string;
  points: number;
  position: number | null;
  region?: IRegion | null;
  badges?: IBadge[];
}

export interface IPlayerLookup {
  id: string;
  name: string;
  region: IRegion | null;
  points: number;
  position: number | null;
  owned: boolean;
}

export interface IPlayerDetails {
  id: string;
  name: string;
  region: IRegion | null;
  points: number;
  position: number | null;
  createdAt?: string;
  memberSinceYear?: number;
  firstVictorsCount?: number;
  hardestDemon: IDemonSummary | null;
  completedDemons: IDemonSummary[];
  badges?: IBadge[];
}

export interface IPlayerCreateRequest {
  name: string;
  region: BulgarianRegion | null;
}

export interface IPlayerClaimRequest {
  id: string;
  requesterId: string;
  requesterName: string;
  player: IPlayerSummary;
  status: PlayerClaimStatus;
  reviewedById: string | null;
  reviewedAt: string | null;
  createdAt: string;
}
