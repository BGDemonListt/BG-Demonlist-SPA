import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import QueryError from '../../../components/query-error/QueryError';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import SkeletonRows from '../../../components/skeleton/SkeletonRows';
import { useFetchMapPack } from '../../../hooks/map-packs/useMapPacks';
import { buildLevelDetailRoute } from '../../../types';
import type { IMapPackSummary } from '../../../types/interfaces/map-pack.interface';
import { cn, formatPoints } from '../../../utils';
import PackMark from './PackMark';
import TierBadge from './TierBadge';

export default function MapPackCard({ pack }: { pack: IMapPackSummary }) {
  const { t } = useTranslation();
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const detail = useFetchMapPack(pack.id, expanded);

  return (
    <article
      className="overflow-hidden rounded-2xl border border-box-outline bg-box"
      style={{ backgroundImage: 'radial-gradient(ellipse at 0% 0%, color-mix(in srgb, ' + pack.tier.color
        + ' 14%, transparent), transparent 68%)' }}
    >
      <h2>
        <button
          type="button"
          id={id + '-toggle'}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
          className="flex min-h-28 w-full cursor-pointer items-center gap-3 p-4 text-left hover:bg-white/4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red motion-safe:transition-colors sm:p-5"
        >
          <PackMark color={pack.tier.color} />
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="min-w-0 break-words text-base font-semibold leading-tight text-white sm:text-lg">{pack.name}</span>
              <TierBadge tier={pack.tier} />
            </span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-text-gray">
              <span>{t('mapPacks.levelCount', { count: pack.levelCount })}</span>
              <span className="text-green-300">{t('mapPacks.bonus', { points: formatPoints(pack.bonusPoints) })}</span>
            </span>
          </span>
          <ChevronDown size={17} aria-hidden="true" className={cn(
            'shrink-0 text-text-gray motion-safe:transition-transform motion-safe:duration-200', expanded && 'rotate-180',
          )} />
        </button>
      </h2>
      <div
        id={id}
        aria-labelledby={id + '-toggle'}
        role="region"
        inert={!expanded}
        className={cn('grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200',
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
      >
        <div className="min-h-0 overflow-hidden">
          {(expanded || detail.data) && (
            <div className="border-t border-box-outline px-4 py-3 sm:px-5">
              <SkeletonHandoff
                isLoading={detail.isLoading}
                fallback={<SkeletonRows count={Math.min(pack.levelCount, 5)} rowClassName="h-9" className="grid gap-1" />}
              >
                {detail.data ? (
                  <ol className="flex flex-col divide-y divide-box-outline">
                    {detail.data.levels.map((level) => (
                      <li key={level.id}>
                        <Link to={buildLevelDetailRoute(level.levelId)}
                          className="flex min-h-10 items-center gap-2 rounded-md px-1 text-sm font-medium text-white hover:bg-white/5 hover:text-red">
                          <span className="min-w-9 shrink-0 text-xs tabular-nums text-text-gray">#{level.position}</span>
                          <span className="min-w-0 flex-1 break-words">{level.name}</span>
                          <span className="shrink-0 text-xs tabular-nums text-text-gray">{formatPoints(level.points)}</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                ) : detail.isError && <QueryError onRetry={() => void detail.refetch()} />}
              </SkeletonHandoff>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
