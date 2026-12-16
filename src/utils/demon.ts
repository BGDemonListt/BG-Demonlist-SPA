import type { IDemonDetails, IDemonSummary } from '../types';

export function demonDetailsToSummary(demon: IDemonDetails): IDemonSummary {
  return {
    id: demon.id,
    levelId: demon.levelId,
    name: demon.levelTitle,
    position: demon.position,
    points: demon.points,
    creator: demon.creatorName,
    youtubeUrl: demon.youtubeUrl,
    overrideThumbnail: demon.overrideThumbnail ?? null,
    overrideThumbnailEnabled: demon.overrideThumbnailEnabled ?? false,
    thumbnailUrl: demon.thumbnailUrl,
    skillsetTags: demon.skillsetTags,
  };
}
