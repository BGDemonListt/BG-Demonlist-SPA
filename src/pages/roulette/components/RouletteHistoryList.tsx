import { useTranslation } from 'react-i18next';
import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import type { IRouletteHistoryEntry } from '../types/roulette.types';

interface RouletteHistoryListProps {
  history: IRouletteHistoryEntry[];
}

export function RouletteHistoryList({ history }: RouletteHistoryListProps) {
  const { t } = useTranslation();

  if (history.length === 0) return null;

  return (
    <div className="flex flex-col gap-3.5">
      {history.map((entry) => (
        <DemonBannerCard
          key={`${entry.round}-${entry.demon.id}`}
          demon={entry.demon}
          dimmed
          leftBadge={
            <div className="flex flex-col items-center min-w-[68px]">
              <span className="text-white font-bold text-3xl sm:text-4xl leading-none">
                {entry.achievedPercent}%
              </span>
              {entry.skipped && (
                <span className="mt-1 px-2 py-0.5 rounded bg-box-red border border-red/50 text-[10px] font-semibold uppercase text-red">
                  {t('roulette.skippedBadge')}
                </span>
              )}
            </div>
          }
        />
      ))}
    </div>
  );
}

export default RouletteHistoryList;
