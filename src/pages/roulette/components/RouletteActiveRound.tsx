import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import { ROULETTE_TOTAL_ROUNDS } from '../../../constants';
import type { IDemonSummary } from '../../../types';

interface RouletteActiveRoundProps {
  demon: IDemonSummary;
  targetPercent: number;
  onComplete: (achievedPercent: number) => void;
}

export function RouletteActiveRound({
  demon,
  targetPercent,
  onComplete,
}: RouletteActiveRoundProps) {
  const { t } = useTranslation();
  const [achievedInput, setAchievedInput] = useState(String(targetPercent));

  const handleComplete = () => {
    const parsed = Number(achievedInput);
    const validPercent = Number.isFinite(parsed)
      ? Math.min(ROULETTE_TOTAL_ROUNDS, Math.max(targetPercent, Math.floor(parsed)))
      : targetPercent;
    onComplete(validPercent);
  };

  return (
    <div className="flex flex-col gap-5">
      <DemonBannerCard
        demon={demon}
        leftBadge={
          <span className="text-red font-bold text-3xl sm:text-4xl min-w-[64px] text-center block">
            {targetPercent}%
          </span>
        }
      />

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
        <label className="flex items-center gap-2 text-xs text-text-gray bg-content-box border border-box-outline rounded-full px-3.5 py-2">
          <span>{t('roulette.achievedLabel')}</span>
          <input
            type="number"
            min={targetPercent}
            max={ROULETTE_TOTAL_ROUNDS}
            value={achievedInput}
            onChange={(e) => setAchievedInput(e.target.value)}
            aria-label={t('roulette.achievedLabel')}
            className="w-14 bg-transparent text-white font-semibold text-sm text-center focus:outline-none"
          />
          <span className="text-red font-semibold">%</span>
        </label>

        <Button
          type="button"
          variant="primary"
          size="md"
          onClick={handleComplete}
          className="min-w-[210px]"
        >
          {t('roulette.markCompleted')}
        </Button>
      </div>
    </div>
  );
}

export default RouletteActiveRound;
