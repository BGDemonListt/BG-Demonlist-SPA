import { Check, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../components/button/Button';
import { buildLevelDetailRoute, type IDemonSummary } from '../../../types';
import { cn, formatPoints } from '../../../utils';

interface CatalogDemonRowProps {
  demon: IDemonSummary;
  isAdded: boolean;
  wasRemovedFromLoaded: boolean;
  onToggle: (demon: IDemonSummary) => void;
}

export function CatalogDemonRow({
  demon,
  isAdded,
  wasRemovedFromLoaded,
  onToggle,
}: CatalogDemonRowProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        'rounded-xl px-4 py-3 flex items-center justify-between gap-3 border transition-colors',
        isAdded
          ? 'bg-box-red/40 border-box-red-outline'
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
            {wasRemovedFromLoaded && (
              <span className="text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-status-pending-bg border border-status-pending-border text-status-pending-text shrink-0">
                {t('calculator.catalog.removedFromProfile')}
              </span>
            )}
          </div>
          <p className="text-xs text-text-gray truncate mt-0.5">
            {demon.creator} ·{' '}
            <span className="text-white/80 tabular-nums">
              {formatPoints(demon.points)} {t('leaderboard.pointsUnit')}
            </span>
          </p>
        </div>
      </div>

      <Button
        variant={isAdded ? 'surface' : 'primary'}
        size="sm"
        onClick={() => onToggle(demon)}
        leftIcon={isAdded ? <Check size={14} /> : <Plus size={14} />}
        className="shrink-0 min-w-[92px]"
      >
        {isAdded
          ? t('calculator.catalog.addedButton')
          : t('calculator.catalog.addButton')}
      </Button>
    </div>
  );
}

export default CatalogDemonRow;
