import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import type { IRouletteCompletedRound } from '../types/roulette.types';

interface RouletteHistoryListProps {
  completedRounds: IRouletteCompletedRound[];
}

export function RouletteHistoryList({
  completedRounds,
}: RouletteHistoryListProps) {
  if (completedRounds.length === 0) return null;

  return (
    <div className="flex flex-col gap-4">
      {completedRounds.map((entry) => (
        <DemonBannerCard
          key={`${entry.round}-${entry.demon.id}`}
          demon={entry.demon}
          dimmed
          leftBadge={
            <span className="text-white font-bold text-3xl sm:text-4xl min-w-[64px] text-center block">
              {entry.achievedPercent}%
            </span>
          }
        />
      ))}
    </div>
  );
}

export default RouletteHistoryList;
