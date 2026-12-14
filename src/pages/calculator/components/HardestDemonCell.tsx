import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { buildLevelDetailRoute, type IDemonSummary } from '../../../types';
import { formatPoints } from '../../../utils';
import CalculatorStatCell from './CalculatorStatCell';
import StatDeltaBadge from './StatDeltaBadge';

interface HardestDemonCellProps {
  hardestDemon: IDemonSummary | null;
  isNewHardest: boolean;
}

export function HardestDemonCell({
  hardestDemon,
  isNewHardest,
}: HardestDemonCellProps) {
  const { t } = useTranslation();

  return (
    <CalculatorStatCell
      label={t('calculator.stats.hardestDemon')}
      footer={
        hardestDemon ? (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-xs text-text-gray tabular-nums">
              {t('calculator.stats.demonMeta', {
                position: hardestDemon.position,
                points: formatPoints(hardestDemon.points),
              })}
            </span>
            {isNewHardest && (
              <StatDeltaBadge tone="positive" className="text-[11px] px-2">
                <Sparkles size={10} />
                {t('calculator.stats.newHardest')}
              </StatDeltaBadge>
            )}
          </div>
        ) : (
          <span className="text-xs text-text-gray">
            {t('calculator.stats.none')}
          </span>
        )
      }
    >
      {hardestDemon ? (
        <Link
          to={buildLevelDetailRoute(hardestDemon.levelId)}
          className="text-xl sm:text-2xl font-semibold leading-8 text-red hover:underline truncate max-w-full"
          title={hardestDemon.name}
        >
          {hardestDemon.name}
        </Link>
      ) : (
        <span className="text-2xl sm:text-[32px] font-semibold leading-8 text-text-gray">
          —
        </span>
      )}
    </CalculatorStatCell>
  );
}

export default HardestDemonCell;
