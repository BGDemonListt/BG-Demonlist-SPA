import { Check, ChevronDown, Layers3 } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import SkeletonRows from '../../../components/skeleton/SkeletonRows';
import { useFetchMapPackProgress } from '../../../hooks/map-packs/useMapPacks';
import { RoutePage } from '../../../types';
import { cn, formatPoints } from '../../../utils';
import PackMark from '../../map-packs/components/PackMark';
import TierBadge from '../../map-packs/components/TierBadge';

export default function ProfileMapPacks({ playerId }: { playerId: string }) {
  const { t } = useTranslation();
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [page, setPage] = useState(1);
  const progress = useFetchMapPackProgress(playerId, page, expanded);

  return (
    <section className="overflow-hidden rounded-2xl border border-box-outline bg-box">
      <h2>
        <button
          type="button"
          id={id + '-toggle'}
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
          className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 text-left text-sm font-semibold text-white hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red motion-safe:transition-colors sm:px-5"
        >
          <Layers3 size={18} className="text-red" aria-hidden="true" />
          <span className="flex-1">{t('mapPacks.title')}</span>
          <ChevronDown size={17} aria-hidden="true" className={cn(
            'text-text-gray motion-safe:transition-transform motion-safe:duration-200', expanded && 'rotate-180',
          )} />
        </button>
      </h2>
      <div
        id={id}
        role="region"
        aria-labelledby={id + '-toggle'}
        inert={!expanded}
        className={cn('grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-200',
          expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
      >
        <div className="min-h-0 overflow-hidden">
          {(expanded || progress.data) && (
            <div className="border-t border-box-outline px-4 py-3 sm:px-5">
              <div className="max-h-[min(22rem,45vh)] overflow-y-auto overscroll-contain [scrollbar-gutter:stable]">
                <SkeletonHandoff
                  isLoading={progress.isLoading}
                  fallback={<SkeletonRows count={3} className="grid gap-2" rowClassName="h-16" />}
                >
                  {progress.data?.content.length ? (
                    <ul className="divide-y divide-box-outline">
                      {progress.data.content.map(({ pack, completedLevelCount, earnedBonusPoints }) => {
                        const completed = completedLevelCount === pack.levelCount;
                        const label = t('mapPacks.progress', { completed: completedLevelCount, total: pack.levelCount });
                        return (
                          <li key={pack.id} className="flex min-h-16 items-center gap-3 py-2 pr-2">
                            <PackMark color={pack.tier.color} />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="min-w-0 break-words text-sm font-semibold text-white">{pack.name}</span>
                                <TierBadge tier={pack.tier} />
                              </div>
                              {completed ? (
                                <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-text-gray">
                                  <Check size={13} aria-hidden="true" />{t('mapPacks.completed')}
                                </span>
                              ) : (
                                <div
                                  role="progressbar"
                                  aria-label={pack.name}
                                  aria-valuenow={completedLevelCount}
                                  aria-valuemax={pack.levelCount}
                                  aria-valuetext={label}
                                  className="mt-1.5 h-1.5 max-w-48 overflow-hidden rounded-full bg-white/10"
                                >
                                  <div className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300"
                                    style={{ width: (100 * completedLevelCount / pack.levelCount) + '%', backgroundColor: pack.tier.color }} />
                                </div>
                              )}
                            </div>
                            <span className={cn('shrink-0 text-xs font-semibold tabular-nums',
                              completed ? 'text-green-300' : 'text-text-gray')}>
                              {completed ? t('mapPacks.bonus', { points: formatPoints(earnedBonusPoints) }) : label}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : progress.isError ? <QueryError onRetry={() => void progress.refetch()} /> : (
                    <p className="py-2 text-sm text-text-gray">{t('mapPacks.profileEmpty')}</p>
                  )}
                </SkeletonHandoff>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <Link to={RoutePage.MAP_PACKS} className="text-sm font-semibold text-red hover:underline">
                  {t('mapPacks.browse')}
                </Link>
                <Pagination currentPage={page} totalPages={progress.data?.totalPages ?? 0} onPageChange={setPage} />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
