import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Card from '../../../components/card/Card';
import { buildLevelDetailRoute, type IPlayerDetails } from '../../../types';
import { formatPoints } from '../../../utils';

interface ProfileStatsBarProps {
  player: IPlayerDetails;
}

export function ProfileStatsBar({ player }: ProfileStatsBarProps) {
  const { t } = useTranslation();

  const completedCount = player.completedDemons?.length ?? 0;
  const fvs = player.firstVictorsCount ?? 0;

  return (
    <Card
      variant="box"
      className="px-5 py-6 sm:px-8 sm:py-7 grid grid-cols-2 lg:grid-cols-4 gap-y-6 gap-x-4 text-center"
    >
      {/* Rank */}
      <div className="flex flex-col items-center justify-center gap-1.5">
        <span className="text-xs text-text-gray font-medium">
          {t('profile.stats.rank')}
        </span>
        <span className="text-red text-2xl sm:text-3xl font-bold leading-tight">
          {player.position !== null ? `#${player.position}` : '—'}
        </span>
      </div>

      {/* Points */}
      <div className="flex flex-col items-center justify-center gap-1.5">
        <span className="text-xs text-text-gray font-medium">
          {t('profile.stats.points')}
        </span>
        <span className="text-red text-2xl sm:text-3xl font-bold leading-tight">
          {formatPoints(player.points)}
        </span>
      </div>

      {/* Hardest Demon */}
      <div className="flex flex-col items-center justify-center gap-1.5 min-w-0">
        <span className="text-xs text-text-gray font-medium">
          {t('profile.stats.hardestDemon')}
        </span>
        {player.hardestDemon ? (
          <Link
            to={buildLevelDetailRoute(player.hardestDemon.levelId)}
            className="text-red hover:text-white text-xl sm:text-2xl font-bold leading-tight transition-colors truncate max-w-full"
          >
            {player.hardestDemon.name}
          </Link>
        ) : (
          <span className="text-text-gray text-xl sm:text-2xl font-semibold">
            —
          </span>
        )}
      </div>

      {/* Completed Levels + FVs */}
      <div className="flex flex-col items-center justify-center gap-1.5">
        <span className="text-xs text-text-gray font-medium">
          {t('profile.stats.completedLevels')}
        </span>
        <span className="text-red text-2xl sm:text-3xl font-bold leading-tight">
          {fvs > 0
            ? t('profile.stats.completedWithFvs', {
                count: completedCount,
                fvs,
              })
            : completedCount}
        </span>
      </div>
    </Card>
  );
}

export default ProfileStatsBar;
