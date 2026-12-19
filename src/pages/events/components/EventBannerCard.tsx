import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import BadgeIcon from '../../../components/badge-icon/BadgeIcon';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import { useEventBannerImage } from '../../../hooks/events/useEventBannerImage';
import {
  buildLevelDetailRoute,
  Locale,
  type IBadge,
  type ICommunityEvent,
  type IDemonOption,
} from '../../../types';
import { formatEventTimeLabel, resolveApiFileUrl } from '../../../utils';
import { useEventStatus } from '../hooks/useEventStatus';

interface EventBannerCardProps {
  event: ICommunityEvent;
  demon?: IDemonOption;
  badge?: IBadge;
  nowMs: number;
}

export function EventBannerCard({
  event,
  demon,
  badge,
  nowMs,
}: EventBannerCardProps) {
  const { t, i18n } = useTranslation();
  const status = useEventStatus(event);
  const isBg = !i18n.language?.toLowerCase().startsWith(Locale.EN);
  const title = isBg ? event.titleBg || event.titleEn : event.titleEn || event.titleBg;
  const description = isBg
    ? event.descriptionBg || event.descriptionEn
    : event.descriptionEn || event.descriptionBg;
  const targetLevelId = demon?.levelId ?? event.demonLevelId;
  const { bannerSrc, handleBannerError, handleBannerLoad } =
    useEventBannerImage(event, targetLevelId);
  const badgeSrc = resolveApiFileUrl(event.badgeImage);

  return (
    <article className="relative overflow-hidden rounded-2xl border-2 border-box-outline hover:border-red/60 bg-box min-h-[210px] flex flex-col md:flex-row md:items-center justify-between gap-6 px-6 sm:px-10 py-7 transition-colors">
      {bannerSrc && (
        <img
          src={bannerSrc}
          alt={title}
          loading="lazy"
          onLoad={handleBannerLoad}
          onError={handleBannerError}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#14141a]/95 via-[#14141a]/75 to-[#14141a]/25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#14141a]/15 via-transparent to-[#14141a]/80"
      />

      <div className="relative z-10 flex flex-col items-start gap-3.5 max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-red">
          {t(`events.status.${status}`)}
        </span>
        <h2 className="text-white font-medium text-xl sm:text-2xl leading-snug">
          {title}
        </h2>
        {description && (
          <p className="text-text-gray text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words">
            {description}
          </p>
        )}
        {targetLevelId && (
          <Link
            to={buildLevelDetailRoute(targetLevelId)}
            className={getButtonClasses('primary', 'md', 'mt-1')}
          >
            {t('events.viewLevel')}
          </Link>
        )}
      </div>

      <div className="relative z-10 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 shrink-0">
        {badgeSrc ? (
          <img
            src={badgeSrc}
            alt={event.badgeLabel ?? badge?.name ?? title}
            loading="lazy"
            className="w-20 h-20 sm:w-28 sm:h-28 object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.65)]"
          />
        ) : badge ? (
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-content-box/90 border border-box-outline flex items-center justify-center shadow-lg">
            <BadgeIcon badge={badge} size={36} />
          </div>
        ) : null}
        <span className="text-xs sm:text-sm text-white/95 font-normal whitespace-nowrap">
          {formatEventTimeLabel(event, nowMs, t)}
        </span>
      </div>
    </article>
  );
}

export default EventBannerCard;
