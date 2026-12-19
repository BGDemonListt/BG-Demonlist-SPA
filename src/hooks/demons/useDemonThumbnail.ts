import { useMemo, useState, type SyntheticEvent } from 'react';
import { getYouTubeThumbnailUrl } from '../../utils';

export interface DemonThumbnailSource {
  youtubeUrl?: string | null;
  overrideThumbnail?: string | null;
  overrideThumbnailEnabled?: boolean;
  thumbnailUrl?: string | null;
}

/**
 * Resolves demon banner thumbnails:
 * YouTube maxresdefault first, falling back to mqdefault (on HTTP error or
 * YouTube's 120x90 placeholder image), then enabled overrideThumbnail.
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
      getYouTubeThumbnailUrl(source.youtubeUrl, 'mqdefault'),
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

  const handleImageLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const img = event.currentTarget;
    if (
      imgSrc?.endsWith('/maxresdefault.jpg') &&
      img.naturalWidth === 120 &&
      img.naturalHeight === 90
    ) {
      handleImageError();
    }
  };

  return { imgSrc, handleImageError, handleImageLoad };
}
