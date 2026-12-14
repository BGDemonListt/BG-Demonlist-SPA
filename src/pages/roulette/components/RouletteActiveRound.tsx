import { Flag, SkipForward } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import { ROULETTE_TOTAL_ROUNDS } from '../../../constants';
import type { IDemonSummary } from '../../../types';
import CopyLevelIdButton from './CopyLevelIdButton';

interface RouletteActiveRoundProps {
  demon: IDemonSummary;
  targetPercent: number;
  onSubmitPercent: (achievedPercent: number) => void;
  onSkip: () => void;
  onGiveUp: () => void;
}

export function RouletteActiveRound({
  demon,
  targetPercent,
  onSubmitPercent,
  onSkip,
  onGiveUp,
}: RouletteActiveRoundProps) {
  const { t } = useTranslation();
  const [percentInput, setPercentInput] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const raw = percentInput.trim();
    const value = raw === '' ? targetPercent : Number(raw);

    if (
      !Number.isInteger(value) ||
      value < targetPercent ||
      value > ROULETTE_TOTAL_ROUNDS
    ) {
      setInputError(
        t('roulette.invalidPercent', {
          min: targetPercent,
          max: ROULETTE_TOTAL_ROUNDS,
        }),
      );
      return;
    }

    setInputError(null);
    onSubmitPercent(value);
  };

  return (
    <div className="rounded-2xl border-2 border-red/70 bg-content-box/60 p-3.5 sm:p-4 flex flex-col gap-3.5 shadow-[0_0_24px_rgba(249,19,62,0.1)]">
      <DemonBannerCard
        demon={demon}
        leftBadge={
          <span className="text-red font-bold text-3xl sm:text-4xl min-w-[64px] text-center block">
            {targetPercent}%
          </span>
        }
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-1"
      >
        <div className="flex items-center gap-2.5 flex-wrap">
          <CopyLevelIdButton levelId={demon.levelId} />

          <div className="flex items-center h-10 rounded-xl bg-box border border-box-outline focus-within:border-red px-3 transition-colors">
            <input
              type="number"
              min={targetPercent}
              max={ROULETTE_TOTAL_ROUNDS}
              value={percentInput}
              onChange={(e) => {
                setPercentInput(e.target.value);
                if (inputError) setInputError(null);
              }}
              placeholder={t('roulette.atLeastPlaceholder', {
                percent: targetPercent,
              })}
              aria-label={t('roulette.atLeastPlaceholder', {
                percent: targetPercent,
              })}
              className="w-36 bg-transparent text-sm text-white placeholder:text-text-gray focus:outline-none"
            />
            <span className="text-red font-semibold text-sm">%</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button type="submit" variant="primary" size="sm">
            {t('roulette.doneButton')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<SkipForward size={14} />}
            onClick={onSkip}
          >
            {t('roulette.skipButton')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            leftIcon={<Flag size={14} />}
            onClick={onGiveUp}
            className="text-text-gray hover:text-red"
          >
            {t('roulette.giveUp')}
          </Button>
        </div>
      </form>

      {inputError && (
        <p className="text-xs text-red px-1 font-medium">{inputError}</p>
      )}
    </div>
  );
}

export default RouletteActiveRound;
