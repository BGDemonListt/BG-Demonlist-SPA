import { useMemo } from 'react';
import type { ICommunityEvent } from '../../types';
import { resolveApiFileUrl } from '../../utils';
import { useDemonThumbnail } from '../demons/useDemonThumbnail';
import { useFetchDemonByLevelId } from '../demons/useFetchDemonByLevelId';

/**
 * Resolves the background banner image for a community event:
 * 1. Explicit event.bannerImage URL/path when specified.
 * 2. Otherwise falls back to the linked level's thumbnail (YouTube -> enabled overrideThumbnail).
 */
export function useEventBannerImage(
  event: ICommunityEvent | null,
  targetLevelId?: number,
) {
  const explicitBanner = resolveApiFileUrl(event?.bannerImage);
  const needsDemonThumbnail = Boolean(event && !explicitBanner && targetLevelId);

  const { data: linkedDemon } = useFetchDemonByLevelId(
    needsDemonThumbnail ? targetLevelId : undefined,
  );

  const thumbnailSource = useMemo(() => {
    if (!event || explicitBanner) return null;
    if (linkedDemon) return linkedDemon;
    if (event.youtubeUrl) return { youtubeUrl: event.youtubeUrl };
    return null;
  }, [event, explicitBanner, linkedDemon]);

  const { imgSrc: fallbackThumb, handleImageError, handleImageLoad } =
    useDemonThumbnail(thumbnailSource);

  return {
    bannerSrc: explicitBanner ?? fallbackThumb,
    handleBannerError: explicitBanner ? undefined : handleImageError,
    handleBannerLoad: explicitBanner ? undefined : handleImageLoad,
  };
}
