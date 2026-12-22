export interface IMapPackSummary {
  id: string;
  name: string;
  color: string;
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
  color: string;
  demonIds: string[];
}

export interface IMapPackBonusPreviewRequest {
  playerId?: string;
  addedDemonIds: string[];
  removedDemonIds: string[];
}

export interface IMapPackBonusPreview {
  currentBonusPoints: number;
  projectedBonusPoints: number;
}
