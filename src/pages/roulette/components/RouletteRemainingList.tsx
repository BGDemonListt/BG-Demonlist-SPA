import { useTranslation } from 'react-i18next';
import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import { ROULETTE_TOTAL_ROUNDS } from '../../../constants';
import type { IDemonSummary } from '../../../types';

interface RouletteRemainingListProps {
  activeDemon: IDemonSummary | null;
  queue: IDemonSummary[];
  startPercent: number;
}

export function RouletteRemainingList({
  activeDemon,
  queue,
  startPercent,
}: RouletteRemainingListProps) {
  const { t } = useTranslation();

  const remainingDemons = activeDemon ? [activeDemon, ...queue] : queue;
  const maxSlots = Math.max(0, ROULETTE_TOTAL_ROUNDS - startPercent + 1);
  const visible = remainingDemons.slice(0, maxSlots);

  if (visible.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-text-gray">
          {t('roulette.remainingHeading')}
        </h3>
        <span className="text-xs text-text-gray">
          {t('roulette.remainingCount', { count: visible.length })}
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {visible.map((demon, idx) => (
          <DemonBannerCard
            key={`remaining-${demon.id}-${idx}`}
            demon={demon}
            leftBadge={
              <span className="text-text-gray font-bold text-2xl sm:text-3xl min-w-[64px] text-center block">
                {startPercent + idx}%
              </span>
            }
          />
        ))}
      </div>
    </div>
  );
}

export default RouletteRemainingList;
