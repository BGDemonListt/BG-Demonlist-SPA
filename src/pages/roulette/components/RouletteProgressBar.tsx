import { useTranslation } from 'react-i18next';
import { ROULETTE_TOTAL_ROUNDS } from '../../../constants';

interface RouletteProgressBarProps {
  currentRound: number;
  completedCount: number;
}

export function RouletteProgressBar({
  currentRound,
  completedCount,
}: RouletteProgressBarProps) {
  const { t } = useTranslation();
  const clampedRound = Math.min(ROULETTE_TOTAL_ROUNDS, Math.max(1, currentRound));
  const progressPct = Math.min(
    100,
    Math.max(completedCount > 0 ? (completedCount / ROULETTE_TOTAL_ROUNDS) * 100 : 1, 1),
  );

  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm sm:text-base font-medium text-white">
        {t('roulette.roundProgress', {
          current: clampedRound,
          total: ROULETTE_TOTAL_ROUNDS,
        })}
      </p>

      <div className="w-full h-2.5 rounded-full bg-content-box border border-box-outline/70 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#22c55e] transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}

export default RouletteProgressBar;
