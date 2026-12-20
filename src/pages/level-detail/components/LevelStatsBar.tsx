import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Card from '../../../components/card/Card';
import Skeleton from '../../../components/skeleton/Skeleton';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { buildPlayerProfileRoute, type IDemonDetails, type IPlayerSummary } from '../../../types';
import { formatPoints } from '../../../utils';

interface LevelStatsBarProps {
  demon: IDemonDetails;
  totalVictors?: number;
  firstVictor?: IPlayerSummary | null;
  isLoading?: boolean;
}

export function LevelStatsBar({ demon, totalVictors, firstVictor, isLoading = false }: LevelStatsBarProps) {
  const { t } = useTranslation();

  return (
    <Card
      variant="box"
      className="px-6 sm:px-10 py-6 sm:py-8 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center"
    >
      <div className="flex flex-col items-center justify-center gap-1.5">
        <span className="text-xs sm:text-sm font-light text-white/90">
          {t('levelDetail.stats.rank')}
        </span>
        <span className="text-2xl sm:text-[32px] font-semibold leading-8 text-red">
          #{demon.position}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center gap-1.5">
        <span className="text-xs sm:text-sm font-light text-white/90">
          {t('levelDetail.stats.points')}
        </span>
        <span className="text-2xl sm:text-[32px] font-semibold leading-8 text-red">
          {formatPoints(demon.points)}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center gap-1.5">
        <span className="text-xs sm:text-sm font-light text-white/90">
          {t('levelDetail.stats.victorsCount')}
        </span>
        <SkeletonHandoff isLoading={isLoading} announce={false} fallback={<Skeleton className="h-8 w-12" />}>
          <span className="block text-2xl sm:text-[32px] font-semibold leading-8 text-red">
            {totalVictors ?? '—'}
          </span>
        </SkeletonHandoff>
      </div>

      <div className="flex flex-col items-center justify-center gap-1.5 min-w-0">
        <span className="text-xs sm:text-sm font-light text-white/90">
          {t('levelDetail.stats.firstVictor')}
        </span>
        <SkeletonHandoff className="max-w-full" isLoading={isLoading} announce={false} fallback={<Skeleton className="h-8 w-24 max-w-full" />}>
          {firstVictor ? (
            <Link to={buildPlayerProfileRoute(firstVictor.id)} className="block truncate text-2xl sm:text-[32px] font-semibold leading-8 text-red hover:underline">
              {firstVictor.name}
            </Link>
          ) : (
            <span className="block text-2xl sm:text-[32px] font-semibold leading-8 text-text-gray">—</span>
          )}
        </SkeletonHandoff>
      </div>
    </Card>
  );
}

export default LevelStatsBar;
