import { ArrowDown, ArrowUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPoints } from '../../../utils';
import type { NextRankGap } from '../types/calculator.types';
import { getDeltaTone } from '../utils/demonTiers';
import StatDeltaBadge from './StatDeltaBadge';

interface ProjectedRankFooterProps {
  projectedRank: number | null;
  hasLoadedProfile: boolean;
  rankDelta: number | null;
  originalRank: number | null;
  nextRankGap: NextRankGap | null;
  totalRankedPlayers: number;
}

export function ProjectedRankFooter({
  projectedRank,
  hasLoadedProfile,
  rankDelta,
  originalRank,
  nextRankGap,
  totalRankedPlayers,
}: ProjectedRankFooterProps) {
  const { t } = useTranslation();

  if (projectedRank === null) {
    return (
      <span className="text-xs text-text-gray">
        {t('calculator.stats.unranked')}
      </span>
    );
  }

  if (hasLoadedProfile && rankDelta !== null) {
    return (
      <StatDeltaBadge tone={getDeltaTone(rankDelta)}>
        {rankDelta > 0 ? (
          <>
            <ArrowUp size={12} />
            <span>
              {rankDelta} ({t('calculator.stats.wasRank', { rank: originalRank })})
            </span>
          </>
        ) : rankDelta < 0 ? (
          <>
            <ArrowDown size={12} />
            <span>
              {Math.abs(rankDelta)} (
              {t('calculator.stats.wasRank', { rank: originalRank })})
            </span>
          </>
        ) : (
          <span>{t('calculator.stats.sameRank', { rank: projectedRank })}</span>
        )}
      </StatDeltaBadge>
    );
  }

  return (
    <span className="text-xs text-text-gray">
      {projectedRank === 1
        ? t('calculator.stats.topOne')
        : nextRankGap
          ? t('calculator.stats.ptsBehind', {
              points: formatPoints(nextRankGap.pointsNeeded),
              rank: nextRankGap.rank,
              name: nextRankGap.player.name,
            })
          : t('calculator.stats.outOfPlayers', { total: totalRankedPlayers })}
    </span>
  );
}

export default ProjectedRankFooter;
