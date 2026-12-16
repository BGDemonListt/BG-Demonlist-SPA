import { Eye, EyeOff, RotateCcw, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';

interface RouletteResultBannerProps {
  didWin: boolean;
  completedCount: number;
  skippedCount: number;
  highestPercent: number;
  hasRemaining: boolean;
  showRemaining: boolean;
  onToggleRemaining: () => void;
  onNewGame: () => void;
}

export function RouletteResultBanner({
  didWin,
  completedCount,
  skippedCount,
  highestPercent,
  hasRemaining,
  showRemaining,
  onToggleRemaining,
  onNewGame,
}: RouletteResultBannerProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-2xl bg-box-red border-2 border-box-red-outline p-6 flex flex-col items-center text-center gap-4">
      <Trophy size={30} className="text-red" />

      <div className="flex flex-col gap-1">
        <h2 className="text-xl sm:text-2xl font-semibold text-white">
          {didWin ? t('roulette.wonTitle') : t('roulette.gaveUpTitle')}
        </h2>
        <p className="text-sm text-text-gray">
          {t('roulette.resultsSummary', {
            completed: completedCount,
            percent: highestPercent,
            skips: skippedCount,
          })}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<RotateCcw size={15} />}
          onClick={onNewGame}
        >
          {t('roulette.newGame')}
        </Button>

        {!didWin && hasRemaining && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={showRemaining ? <EyeOff size={15} /> : <Eye size={15} />}
            onClick={onToggleRemaining}
          >
            {showRemaining
              ? t('roulette.hideRemaining')
              : t('roulette.showRemaining')}
          </Button>
        )}
      </div>
    </div>
  );
}

export default RouletteResultBanner;
