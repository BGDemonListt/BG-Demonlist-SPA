export interface ICommunityEvent {
  id: string;
  titleBg: string;
  titleEn: string;
  descriptionBg: string | null;
  descriptionEn: string | null;
  demonId: string | null;
  badgeId: string | null;
  startedAt: string;
  endsAt: string | null;
  active: boolean;
  /** Optional UI / mock metadata fields */
  demonLevelId?: number;
  demonName?: string;
  youtubeUrl?: string;
  bannerImage?: string;
  badgeImage?: string;
  badgeLabel?: string;
  badgeColor?: string;
  progressPercent?: number;
}

export interface IEventRequest {
  titleBg: string;
  titleEn: string;
  descriptionBg?: string | null;
  descriptionEn?: string | null;
  demonId?: string | null;
  badgeId?: string | null;
  bannerImage?: string | null;
  badgeImage?: string | null;
  startedAt: string;
  endsAt?: string | null;
  active: boolean;
}

export interface IFetchEventsParams {
  search?: string;
  page?: number;
  size?: number;
}

export interface IFetchAdminEventsParams extends IFetchEventsParams {
  active?: boolean | null;
}
