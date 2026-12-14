import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import { cn, formatPoints } from '../../../utils';
import type { SimulationMetrics } from '../types/calculator.types';
import { getDeltaTone } from '../utils/demonTiers';
import CalculatorStatCell from './CalculatorStatCell';
import HardestDemonCell from './HardestDemonCell';
import ProjectedRankFooter from './ProjectedRankFooter';
import StatDeltaBadge from './StatDeltaBadge';

interface CalculatorStatsBarProps {
  metrics: SimulationMetrics;
  hasLoadedProfile: boolean;
  originalRank: number | null;
}

export function CalculatorStatsBar({
  metrics,
  hasLoadedProfile,
  originalRank,
}: CalculatorStatsBarProps) {
  const { t } = useTranslation();
  const {
    projectedPoints,
    pointsDelta,
    projectedRank,
    rankDelta,
    hardestDemon,
    isNewHardest,
    completionsCount,
    completionsDelta,
    tierCounts,
    totalRankedPlayers,
    nextRankGap,
  } = metrics;

  return (
    <Card
      variant="box"
      className="px-6 sm:px-10 py-6 sm:py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center"
    >
      <CalculatorStatCell
        label={t('calculator.stats.projectedPoints')}
        footer={
          hasLoadedProfile && pointsDelta !== null ? (
            <StatDeltaBadge tone={getDeltaTone(pointsDelta)}>
              {pointsDelta > 0
                ? `+${formatPoints(pointsDelta)}`
                : pointsDelta < 0
                  ? formatPoints(pointsDelta)
                  : t('calculator.stats.noChange')}
            </StatDeltaBadge>
          ) : (
            <span className="text-xs text-text-gray">
              {t('leaderboard.pointsUnit')}
            </span>
          )
        }
      >
        <span className="text-2xl sm:text-[32px] font-semibold leading-8 text-red tabular-nums">
          {formatPoints(projectedPoints)}
        </span>
      </CalculatorStatCell>

      <CalculatorStatCell
        label={t('calculator.stats.projectedRank')}
        footer={
          <ProjectedRankFooter
            projectedRank={projectedRank}
            hasLoadedProfile={hasLoadedProfile}
            rankDelta={rankDelta}
            originalRank={originalRank}
            nextRankGap={nextRankGap}
            totalRankedPlayers={totalRankedPlayers}
          />
        }
      >
        <span
          className={cn(
            'text-2xl sm:text-[32px] font-semibold leading-8 tabular-nums',
            projectedRank !== null ? 'text-red' : 'text-text-gray',
          )}
        >
          {projectedRank !== null ? `#${projectedRank}` : '—'}
        </span>
      </CalculatorStatCell>

      <CalculatorStatCell
        label={t('calculator.stats.completions')}
        footer={
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {hasLoadedProfile &&
              completionsDelta !== null &&
              completionsDelta !== 0 && (
                <StatDeltaBadge
                  tone={getDeltaTone(completionsDelta)}
                  className="px-2"
                >
                  {completionsDelta > 0
                    ? `+${completionsDelta}`
                    : completionsDelta}
                </StatDeltaBadge>
              )}
            <span className="text-xs text-text-gray">
              {t('calculator.stats.tierBreakdown', {
                main: tierCounts.main,
                extended: tierCounts.extended,
                beginner: tierCounts.beginner,
              })}
            </span>
          </div>
        }
      >
        <span className="text-2xl sm:text-[32px] font-semibold leading-8 text-red tabular-nums">
          {completionsCount}
        </span>
      </CalculatorStatCell>

      <HardestDemonCell
        hardestDemon={hardestDemon}
        isNewHardest={isNewHardest}
      />
    </Card>
  );
}

export default CalculatorStatsBar;
