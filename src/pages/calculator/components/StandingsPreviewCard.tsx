import { Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Card from '../../../components/card/Card';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { buildPlayerProfileRoute } from '../../../types';
import { cn, formatPoints } from '../../../utils';
import type { NextRankGap, StandingEntry } from '../types/calculator.types';

interface StandingsPreviewCardProps {
  standingsWindow: StandingEntry[];
  nextRankGap: NextRankGap | null;
  projectedRank: number | null;
}

export function StandingsPreviewCard({
  standingsWindow,
  nextRankGap,
  projectedRank,
}: StandingsPreviewCardProps) {
  const { t } = useTranslation();

  return (
    <Card variant="box" className="p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Trophy size={18} className="text-red shrink-0" />
          <h2 className="text-lg font-semibold text-white">
            {t('calculator.standings.title')}
          </h2>
        </div>

        {projectedRank === 1 ? (
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-status-accepted-bg border border-status-accepted-border text-status-accepted-text self-start sm:self-auto">
            {t('calculator.stats.topOne')}
          </span>
        ) : nextRankGap ? (
          <span className="text-xs text-text-gray">
            {t('calculator.stats.ptsBehind', {
              points: formatPoints(nextRankGap.pointsNeeded),
              rank: nextRankGap.rank,
              name: nextRankGap.player.name,
            })}
          </span>
        ) : null}
      </div>

      {standingsWindow.length === 0 ? (
        <div className="rounded-xl bg-content-box border border-box-outline px-5 py-6 text-center text-sm text-text-gray">
          {t('calculator.standings.emptyNote')}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {standingsWindow.map((entry) => (
            <div
              key={entry.key}
              className={cn(
                'rounded-xl px-4 sm:px-5 h-[52px] flex items-center justify-between gap-3 border transition-colors',
                entry.isSimulated
                  ? 'bg-box-red border-red/70 shadow-[0_0_20px_rgba(249,19,62,0.12)]'
                  : 'bg-content-box border-transparent hover:border-box-outline',
              )}
            >
              <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
                <span className="text-sm font-semibold text-red w-9 shrink-0 tabular-nums">
                  #{entry.rank}
                </span>

                <div className="flex items-center gap-3 min-w-0">
                  <RegionFlag region={entry.region} size="sm" />
                  {entry.playerId && !entry.isSimulated ? (
                    <Link
                      to={buildPlayerProfileRoute(entry.playerId)}
                      className="text-sm font-normal text-white underline decoration-dotted underline-offset-4 decoration-box-outline hover:text-red hover:decoration-red transition-colors truncate"
                    >
                      {entry.name}
                    </Link>
                  ) : (
                    <span className="text-sm font-semibold text-white truncate">
                      {entry.name}
                    </span>
                  )}

                  {entry.isSimulated && (
                    <span className="text-[11px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded-full bg-red text-white shrink-0">
                      {t('calculator.standings.youBadge')}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-baseline gap-1.5 text-sm font-light whitespace-nowrap shrink-0">
                <span className="text-red font-medium tabular-nums">
                  {formatPoints(entry.points)}
                </span>
                <span className="text-text-gray text-xs sm:text-sm">
                  {t('leaderboard.pointsUnit')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default StandingsPreviewCard;
