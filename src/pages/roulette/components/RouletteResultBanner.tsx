import { RotateCcw, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';

interface RouletteResultBannerProps {
  didWin: boolean;
  completedCount: number;
  highestPercent: number;
  onNewGame: () => void;
}

export function RouletteResultBanner({
  didWin,
  completedCount,
  highestPercent,
  onNewGame,
}: RouletteResultBannerProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl bg-box-red border border-box-red-outline p-6 flex flex-col items-center text-center gap-3">
      <Trophy size={28} className="text-red" />
      <h2 className="text-xl font-semibold text-white">
        {didWin ? t('roulette.wonTitle') : t('roulette.gaveUpTitle')}
      </h2>
      <p className="text-sm text-text-gray">
        {t('roulette.summaryText', {
          completed: completedCount,
          percent: highestPercent,
        })}
      </p>
      <Button
        type="button"
        variant="primary"
        size="sm"
        leftIcon={<RotateCcw size={15} />}
        onClick={onNewGame}
        className="mt-1"
      >
        {t('roulette.newGame')}
      </Button>
    </div>
  );
}

export default RouletteResultBanner;
