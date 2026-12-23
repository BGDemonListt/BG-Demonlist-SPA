export interface IMapPackSummary {
  id: string;
  name: string;
  tier: IMapPackTier;
  levelCount: number;
  bonusPoints: number;
}

export interface IMapPackLevel {
  id: string;
  levelId: number;
  name: string;
  position: number;
  points: number;
}

export interface IMapPack {
  pack: IMapPackSummary;
  levels: IMapPackLevel[];
}

export interface IMapPackProgress {
  pack: IMapPackSummary;
  completedLevelCount: number;
  earnedBonusPoints: number;
}

export interface IMapPackRequest {
  name: string;
  tierId: string;
  demonIds: string[];
}

export interface IMapPackTierRequest {
  name: string;
  color: string;
}

export interface IMapPackTier extends IMapPackTierRequest {
  id: string;
  position: number;
}

export interface IMapPackTierEntry {
  tier: IMapPackTier;
  packCount: number;
}

export type MapPackTierDirection = 'UP' | 'DOWN';

export interface IMapPackBonusPreviewRequest {
  playerId?: string;
  addedDemonIds: string[];
  removedDemonIds: string[];
}

export interface IMapPackBonusPreview {
  currentBonusPoints: number;
  projectedBonusPoints: number;
}
