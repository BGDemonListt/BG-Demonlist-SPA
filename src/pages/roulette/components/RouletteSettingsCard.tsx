import { Play, RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import { Checkbox } from '../../../components/form-inputs';
import { ListTier, type IDemonSummary } from '../../../types';
import type { IRouletteSavedState } from '../types/roulette.types';
import { getRouletteStats } from '../utils/rouletteEngine';
import { getDemonTier } from '../utils/rouletteStorage';
import RouletteSaveControls from './RouletteSaveControls';

interface RouletteSettingsCardProps {
  allDemons: IDemonSummary[];
  poolCount: number;
  state: IRouletteSavedState;
  isSpinning: boolean;
  onToggleTier: (tier: ListTier) => void;
  onToggleSkipAnimation: () => void;
  onStart: () => void;
  onImport: (rawJson: string) => boolean;
}

export function RouletteSettingsCard({
  allDemons,
  poolCount,
  state,
  isSpinning,
  onToggleTier,
  onToggleSkipAnimation,
  onStart,
  onImport,
}: RouletteSettingsCardProps) {
  const { t } = useTranslation();

  const tierCounts = useMemo(() => {
    const counts = {
      [ListTier.MAIN]: 0,
      [ListTier.EXTENDED]: 0,
      [ListTier.BEGINNER]: 0,
    };
    allDemons.forEach((d) => {
      counts[getDemonTier(d.position)] += 1;
    });
    return counts;
  }, [allDemons]);

  const { completedCount, skippedCount, highestPercent } = getRouletteStats(
    state.history,
  );
  const isRunning = state.status === 'active';
  const tierItems: { tier: ListTier; label: string }[] = [
    { tier: ListTier.MAIN, label: t('demonList.tiers.main') },
    { tier: ListTier.EXTENDED, label: t('demonList.tiers.extended') },
    { tier: ListTier.BEGINNER, label: t('demonList.tiers.beginner') },
  ];

  return (
    <Card variant="box" className="p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">
          {t('roulette.settings.title')}
        </h2>
        <span className="text-xs font-medium text-text-gray">
          {t('roulette.settings.poolCount', { count: poolCount })}
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        {tierItems.map(({ tier, label }) => (
          <Checkbox
            key={tier}
            id={`roulette-tier-${tier}`}
            checked={state.settings.tiers[tier]}
            onChange={() => onToggleTier(tier)}
            label={
              <span className="flex items-center justify-between gap-2 text-white">
                <span>{label}</span>
                <span className="text-xs text-text-gray">({tierCounts[tier]})</span>
              </span>
            }
          />
        ))}
      </div>

      <div className="border-t border-box-outline/70 pt-3">
        <Checkbox
          id="roulette-skip-anim"
          checked={state.settings.skipAnimation}
          onChange={onToggleSkipAnimation}
          label={
            <span className="text-white">
              {t('roulette.settings.skipAnimation')}
            </span>
          }
        />
      </div>

      <Button
        type="button"
        variant="primary"
        size="md"
        disabled={poolCount === 0 || isSpinning}
        leftIcon={isRunning ? <RotateCcw size={15} /> : <Play size={15} />}
        onClick={onStart}
        className="w-full"
      >
        {isRunning ? t('roulette.restart') : t('roulette.start')}
      </Button>

      <RouletteSaveControls state={state} onImport={onImport} />

      <div className="border-t border-box-outline/70 pt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-content-box py-2 px-1">
          <p className="text-red font-bold text-base">{completedCount}</p>
          <p className="text-[11px] text-text-gray">{t('roulette.stats.done')}</p>
        </div>
        <div className="rounded-lg bg-content-box py-2 px-1">
          <p className="text-white font-bold text-base">{highestPercent}%</p>
          <p className="text-[11px] text-text-gray">{t('roulette.stats.best')}</p>
        </div>
        <div className="rounded-lg bg-content-box py-2 px-1">
          <p className="text-text-gray font-bold text-base">{skippedCount}</p>
          <p className="text-[11px] text-text-gray">{t('roulette.stats.skips')}</p>
        </div>
      </div>
    </Card>
  );
}

export default RouletteSettingsCard;
