import type {
  DemonDifficulty,
  DemonSort,
  LevelLength,
  ListTier,
  TagMatch,
} from '../enums';
import type { IPageResponse } from './common.interface';
import type { IPlayerSummary } from './player.interface';

export interface IFetchDemonsParams {
  tier?: ListTier;
  minPosition?: number;
  maxPosition?: number;
  name?: string;
  tagIds?: string[];
  tagMatch?: TagMatch;
  sort?: DemonSort;
  page?: number;
  size?: number;
  /** @deprecated Prefer `size` to match API pagination param */
  pageSize?: number;
}

export interface IFetchDemonOptionsParams {
  minPosition?: number;
  maxPosition?: number;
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

export interface IDemonOption {
  id: string;
  levelId: number;
  name: string;
  position: number;
}

export interface IDemonSummary {
  id: string;
  levelId: number;
  name: string;
  position: number;
  points: number;
  creator: string;
  youtubeUrl: string;
  overrideThumbnail?: string | null;
  overrideThumbnailEnabled?: boolean;
  /** Legacy mock-only alias kept optional */
  thumbnailUrl?: string;
  skillsetTags: ISkillsetTag[];
}

export interface IPublicRecord {
  id: string;
  progress: number;
  youtubeUrl: string;
  createdAt: string;
  holder: IPlayerSummary;
}

export interface IDemonRecordsResponse {
  records: IPageResponse<IPublicRecord>;
  totalVictors: number;
  firstVictor: IPlayerSummary | null;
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
  levelPassword?: string | null;
  youtubeUrl: string;
  overrideThumbnail?: string | null;
  overrideThumbnailEnabled?: boolean;
  /** Legacy mock-only alias kept optional */
  thumbnailUrl?: string;
  musicName: string;
  musicId: number;
  musicCreatorName: string;
  musicUrl: string;
  requirement: number;
  position: number;
  points: number;
  difficulty: DemonDifficulty;
  length?: LevelLength | null;
  durationLabel?: string | null;
  gameVersion?: number | string | null;
  skillsetTags: ISkillsetTag[];
  victors?: IDemonVictor[];
}

export interface IDemonRequest {
  levelTitle: string;
  levelId: number;
  creatorName: string;
  creatorId: number;
  description: string;
  levelPassword?: string | null;
  youtubeUrl: string;
  overrideThumbnail?: string | null;
  overrideThumbnailEnabled?: boolean;
  musicName: string;
  musicId: number;
  musicCreatorName: string;
  musicUrl: string;
  requirement: number;
  position: number;
  points?: number;
  difficulty: DemonDifficulty;
  length?: LevelLength | null;
  durationLabel?: string | null;
  gameVersion?: number | null;
  skillsetTagIds: string[];
}

export interface IGDSong {
  id: number;
  title: string;
  artistId?: number;
  artist: string;
  downloadUrl?: string | null;
}

export interface IGDLevelLookup {
  id: number;
  name: string;
  creatorPlayerId: number;
  description: string;
  demonDifficulty?: DemonDifficulty | null;
  length?: LevelLength | null;
  gameVersion?: number | null;
  creatorName?: string | null;
  songId?: number | null;
  song?: IGDSong | null;
}
