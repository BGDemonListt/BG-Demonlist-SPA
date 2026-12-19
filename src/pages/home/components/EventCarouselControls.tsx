import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import BadgeIcon from '../../../components/badge-icon/BadgeIcon';
import type { IBadge, ICommunityEvent } from '../../../types';
import { cn } from '../../../utils';

interface EventCarouselControlsProps {
  events: ICommunityEvent[];
  activeIndex: number;
  isBg: boolean;
  timeLabel: string;
  progressPercent: number;
  badgeImage?: string;
  badge?: IBadge;
  badgeLabel: string;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
}

export function EventCarouselControls({
  events,
  activeIndex,
  isBg,
  timeLabel,
  progressPercent,
  badgeImage,
  badge,
  badgeLabel,
  onPrev,
  onNext,
  onSelect,
}: EventCarouselControlsProps) {
  const { t } = useTranslation();
  const count = events.length;

  return (
    <div className="relative z-10 flex flex-col gap-3 pt-4 shrink-0">
      <div className="h-12 sm:h-14 flex items-end justify-between gap-4">
        <p className="text-xs sm:text-sm text-white/90 font-light truncate">
          {timeLabel}
        </p>

        <div className="flex items-center gap-3 shrink-0 h-full">
          {count > 1 && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onPrev}
                aria-label={t('home.events.prevSlide')}
                className="p-1.5 rounded-lg bg-box/80 border border-box-outline text-text-gray hover:text-white hover:border-red transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label={t('home.events.nextSlide')}
                className="p-1.5 rounded-lg bg-box/80 border border-box-outline text-text-gray hover:text-white hover:border-red transition-colors cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}

          <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center">
            {badgeImage ? (
              <img
                src={badgeImage}
                alt={badgeLabel}
                className="w-full h-full object-contain drop-shadow-lg"
              />
            ) : badge ? (
              <div className="w-full h-full rounded-xl bg-content-box/90 border border-box-outline flex items-center justify-center shadow-lg">
                <BadgeIcon badge={badge} size={28} />
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <div className="w-full h-2 rounded-full bg-box-outline/45 overflow-hidden">
        <div
          className="h-full rounded-full bg-white/75 transition-all duration-500"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-2 pt-1">
          {events.map((ev, idx) => (
            <button
              key={ev.id}
              type="button"
              aria-label={isBg ? ev.titleBg : ev.titleEn}
              onClick={() => onSelect(idx)}
              className={cn(
                'h-1.5 rounded-full transition-all cursor-pointer',
                idx === activeIndex
                  ? 'w-7 bg-red'
                  : 'w-2 bg-box-outline hover:bg-text-gray',
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default EventCarouselControls;
