import type { DemonDifficulty, LevelLength, ListTier } from '../enums';
import type { IPlayerSummary } from './player.interface';

export interface IFetchDemonsParams {
  tier?: ListTier;
  name?: string;
  tagIds?: string[];
  page?: number;
  pageSize?: number;
}

export interface ISkillsetTag {
  id: string;
  name: string;
}

export interface IDemonBase {
  id: string;
  levelTitle: string;
  levelId: number;
}

export interface IDemonSummary {
  id: string;
  levelId: number;
  name: string;
  position: number;
  points: number;
  creator: string;
  youtubeUrl: string;
  thumbnailUrl?: string;
  skillsetTags: ISkillsetTag[];
}

export interface IDemonVictor {
  id: string;
  player: IPlayerSummary;
  progress: number;
  youtubeUrl: string;
  completedAt: string;
  isFirstVictor?: boolean;
}

export interface IDemonDetails extends IDemonBase {
  creatorName: string;
  creatorId: number;
  description: string;
  levelPassword: string;
  youtubeUrl: string;
  thumbnailUrl?: string;
  musicName: string;
  musicId: number;
  musicCreatorName: string;
  musicUrl: string;
  requirement: number;
  position: number;
  points: number;
  difficulty: DemonDifficulty;
  length?: LevelLength;
  durationLabel?: string;
  gameVersion?: string;
  skillsetTags: ISkillsetTag[];
  victors?: IDemonVictor[];
}

export interface IDemonRequest {
  levelTitle: string;
  levelId: number;
  creatorName: string;
  creatorId: number;
  description: string;
  levelPassword: string;
  youtubeUrl: string;
  musicName: string;
  musicId: number;
  musicCreatorName: string;
  musicUrl: string;
  requirement: number;
  position: number;
  points?: number;
  difficulty: DemonDifficulty;
  skillsetTagIds: string[];
}
