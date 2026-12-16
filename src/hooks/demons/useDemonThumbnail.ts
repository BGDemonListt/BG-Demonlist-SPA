import { useMemo, useState } from 'react';
import { getYouTubeThumbnailUrl } from '../../utils';

export interface DemonThumbnailSource {
  youtubeUrl?: string | null;
  overrideThumbnail?: string | null;
  overrideThumbnailEnabled?: boolean;
  thumbnailUrl?: string | null;
}

/**
 * Resolves demon banner thumbnails following the API contract:
 * YouTube thumbnail first, then enabled overrideThumbnail on error, then placeholder.
 */
export function useDemonThumbnail(source: DemonThumbnailSource | null) {
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  const candidates = useMemo(() => {
    if (!source) return [];
    const override =
      source.overrideThumbnailEnabled && source.overrideThumbnail
        ? source.overrideThumbnail
        : null;

    return [
      getYouTubeThumbnailUrl(source.youtubeUrl, 'maxresdefault'),
      getYouTubeThumbnailUrl(source.youtubeUrl, 'hqdefault'),
      override,
      source.thumbnailUrl || null,
    ].filter(
      (url, idx, arr): url is string =>
        Boolean(url) && arr.indexOf(url) === idx,
    );
  }, [source]);

  const imgSrc = candidates.find((url) => !failedUrls.includes(url)) ?? null;

  const handleImageError = () => {
    if (imgSrc && !failedUrls.includes(imgSrc)) {
      setFailedUrls((prev) => [...prev, imgSrc]);
    }
  };

  return { imgSrc, handleImageError };
}
