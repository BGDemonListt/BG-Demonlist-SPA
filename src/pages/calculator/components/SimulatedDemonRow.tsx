import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  buildLevelDetailRoute,
  ListTier,
  type IDemonSummary,
} from '../../../types';
import { cn, formatPoints } from '../../../utils';
import { getDemonTier } from '../utils/demonTiers';

interface SimulatedDemonRowProps {
  demon: IDemonSummary;
  isNewlyAdded: boolean;
  onRemove: (demonId: string) => void;
}

const TIER_BADGE_CLASSES: Record<ListTier, string> = {
  [ListTier.MAIN]: 'border-red/40 bg-box-red text-red',
  [ListTier.EXTENDED]: 'border-box-outline bg-highlight-box text-white/90',
  [ListTier.BEGINNER]: 'border-box-outline bg-content-box text-text-gray',
};

const TIER_LABEL_KEYS: Record<ListTier, string> = {
  [ListTier.MAIN]: 'calculator.catalog.mainTier',
  [ListTier.EXTENDED]: 'calculator.catalog.extendedTier',
  [ListTier.BEGINNER]: 'calculator.catalog.beginnerTier',
};

export function SimulatedDemonRow({
  demon,
  isNewlyAdded,
  onRemove,
}: SimulatedDemonRowProps) {
  const { t } = useTranslation();
  const tier = getDemonTier(demon.position);

  return (
    <div
      className={cn(
        'rounded-xl px-4 py-3 flex items-center justify-between gap-3 border transition-colors',
        isNewlyAdded
          ? 'bg-box-red/60 border-box-red-outline'
          : 'bg-content-box border-box-outline/70 hover:border-box-outline',
      )}
    >
      <div className="flex items-center gap-3.5 min-w-0">
        <span className="text-sm sm:text-base font-semibold text-red w-10 shrink-0 tabular-nums">
          #{demon.position}
        </span>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={buildLevelDetailRoute(demon.levelId)}
              className="text-sm sm:text-base font-semibold text-white hover:text-red transition-colors truncate"
            >
              {demon.name}
            </Link>

            <span
              className={cn(
                'text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full border shrink-0',
                TIER_BADGE_CLASSES[tier],
              )}
            >
              {t(TIER_LABEL_KEYS[tier])}
            </span>

            {isNewlyAdded && (
              <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-status-accepted-bg border border-status-accepted-border text-status-accepted-text shrink-0">
                {t('calculator.simulated.addedBadge')}
              </span>
            )}
          </div>
          <p className="text-xs text-text-gray truncate mt-0.5">
            {demon.creator}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-xs sm:text-sm font-medium text-red tabular-nums whitespace-nowrap">
          {t('calculator.simulated.pointsBadge', {
            points: formatPoints(demon.points),
          })}
        </span>

        <button
          type="button"
          onClick={() => onRemove(demon.id)}
          aria-label={t('calculator.simulated.removeAria', {
            name: demon.name,
          })}
          className="p-2 rounded-lg border border-box-outline bg-box text-text-gray hover:text-red hover:border-red/70 hover:bg-box-red transition-colors cursor-pointer"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

export default SimulatedDemonRow;
