import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import {
  buildLevelDetailRoute,
  Locale,
  type ICommunityEvent,
} from '../../../types';
import { formatEventTimeLabel } from '../../../utils';

interface EventBannerCardProps {
  event: ICommunityEvent;
  nowMs: number;
}

export function EventBannerCard({ event, nowMs }: EventBannerCardProps) {
  const { t, i18n } = useTranslation();
  const isBg = !i18n.language?.toLowerCase().startsWith(Locale.EN);
  const title = isBg ? event.titleBg : event.titleEn;
  const description = isBg ? event.descriptionBg : event.descriptionEn;

  return (
    <article className="relative overflow-hidden rounded-2xl border-2 border-box-outline hover:border-red/60 bg-box min-h-[210px] flex flex-col md:flex-row md:items-center justify-between gap-6 px-6 sm:px-10 py-7 transition-colors">
      {event.bannerImage && (
        <img
          src={event.bannerImage}
          alt={title}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
      )}

      {/* Left-heavy dark gradient matching Figma events layout */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#14141a]/95 via-[#14141a]/75 to-[#14141a]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#14141a]/15 via-transparent to-[#14141a]/80"
      />

      {/* Left Title + Description + CTA */}
      <div className="relative z-10 flex flex-col items-start gap-4 max-w-3xl">
        <h2 className="text-white font-medium text-xl sm:text-2xl leading-snug">
          {title}
        </h2>
        <p className="text-text-gray text-sm sm:text-base leading-relaxed">
          {description}
        </p>
        <Link
          to={buildLevelDetailRoute(event.demonLevelId)}
          className={getButtonClasses('primary', 'md', 'mt-1')}
        >
          {t('events.viewLevel')}
        </Link>
      </div>

      {/* Right Badge Emblem + Countdown */}
      <div className="relative z-10 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 shrink-0">
        {event.badgeImage && (
          <img
            src={event.badgeImage}
            alt={event.badgeLabel}
            loading="lazy"
            className="w-20 h-20 sm:w-28 sm:h-28 object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
          />
        )}
        <span className="text-xs sm:text-sm text-white/95 font-normal whitespace-nowrap">
          {formatEventTimeLabel(event, nowMs, t)}
        </span>
      </div>
    </article>
  );
}

export default EventBannerCard;
