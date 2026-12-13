export interface ICommunityEvent {
  id: string;
  titleBg: string;
  titleEn: string;
  descriptionBg: string;
  descriptionEn: string;
  demonLevelId: number;
  demonName: string;
  youtubeUrl: string;
  badgeLabel: string;
  badgeColor: string;
  endsAt: string | null;
  startedAt: string;
  progressPercent?: number;
}
