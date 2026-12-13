import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { buildLevelDetailRoute, type IDemonSummary } from '../../types';
import { cn, getYouTubeThumbnailUrl } from '../../utils';
import SkillsetTagPill from '../skillset-tag-pill/SkillsetTagPill';

interface DemonBannerCardProps {
  demon: IDemonSummary;
  leftBadge?: ReactNode;
  dimmed?: boolean;
  disableLink?: boolean;
  hideRank?: boolean;
  titleAs?: 'h1' | 'h2';
  className?: string;
}

export function DemonBannerCard({
  demon,
  leftBadge,
  dimmed = false,
  disableLink = false,
  hideRank = false,
  titleAs: TitleTag = 'h2',
  className,
}: DemonBannerCardProps) {
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  const candidates = [
    demon.thumbnailUrl || null,
    getYouTubeThumbnailUrl(demon.youtubeUrl, 'maxresdefault'),
    getYouTubeThumbnailUrl(demon.youtubeUrl, 'hqdefault'),
  ].filter((url, idx, arr): url is string => Boolean(url) && arr.indexOf(url) === idx);

  const imgSrc = candidates.find((url) => !failedUrls.includes(url)) ?? null;

  const handleImageError = () => {
    if (imgSrc && !failedUrls.includes(imgSrc)) {
      setFailedUrls((prev) => [...prev, imgSrc]);
    }
  };

  const content = (
    <div
      className={cn(
        'group relative overflow-hidden rounded-2xl border-2 border-box-outline bg-box min-h-[140px] sm:min-h-[160px] flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 sm:px-9 py-5 transition-all',
        !disableLink && 'hover:border-red/70 hover:shadow-[0_0_24px_rgba(249,19,62,0.12)]',
        dimmed && 'opacity-50 grayscale',
        className,
      )}
    >
      {imgSrc && (
        <img
          src={imgSrc}
          alt={demon.name}
          loading="lazy"
          onError={handleImageError}
          className={cn(
            'absolute inset-0 w-full h-full object-cover object-center pointer-events-none transition-transform duration-500',
            !disableLink && 'group-hover:scale-[1.03]',
          )}
        />
      )}

      {/* Dark gradient matching Figma (left-heavy readability + top/bottom vignette) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#14141a]/95 via-[#14141a]/75 to-[#14141a]/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#14141a]/10 via-transparent to-[#14141a]/85"
      />

      {/* Left info */}
      <div className="relative z-10 flex items-center gap-5 min-w-0">
        {leftBadge && <div className="shrink-0">{leftBadge}</div>}
        <div className="min-w-0">
          <TitleTag className="text-white font-semibold text-2xl sm:text-4xl leading-tight truncate">
            {demon.name}
          </TitleTag>
          <p className="text-text-gray text-sm sm:text-base font-normal mt-1 truncate">
            {demon.creator}
          </p>
        </div>
      </div>

      {/* Right rank + skillset tags */}
      <div
        className={cn(
          'relative z-10 flex flex-row sm:flex-col items-center sm:items-end gap-3 sm:gap-5 shrink-0',
          hideRank ? 'justify-end sm:self-end' : 'justify-between',
        )}
      >
        {!hideRank && (
          <span className="text-white font-semibold text-3xl sm:text-[42px] leading-none tracking-tight">
            #{demon.position}
          </span>
        )}

        {demon.skillsetTags.length > 0 && (
          <div className="flex flex-wrap justify-end gap-2">
            {demon.skillsetTags.slice(0, 4).map((tag) => (
              <SkillsetTagPill key={tag.id} name={tag.name} />
            ))}
          </div>
        )}
      </div>
    </div>
  );

  if (disableLink) {
    return content;
  }

  return (
    <Link
      to={buildLevelDetailRoute(demon.levelId)}
      className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-red rounded-2xl"
    >
      {content}
    </Link>
  );
}

export default DemonBannerCard;
