import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { buildPlayerProfileRoute, type IPlayerSummary } from '../../../types';
import { formatPoints } from '../../../utils';

interface PlayerRowProps {
  player: IPlayerSummary;
  displayRank: number;
}

export function PlayerRow({ player, displayRank }: PlayerRowProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl bg-content-box border border-transparent hover:border-box-outline px-4 sm:px-5 h-[52px] flex items-center justify-between gap-3 transition-colors">
      <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
        <span className="text-sm font-medium text-red w-9 shrink-0">
          #{displayRank}
        </span>

        <div className="flex items-center gap-3 min-w-0">
          <RegionFlag region={player.region} size="sm" />
          <Link
            to={buildPlayerProfileRoute(player.id)}
            className="text-sm font-normal text-white underline decoration-dotted underline-offset-4 decoration-box-outline hover:text-red hover:decoration-red transition-colors truncate"
          >
            {player.name}
          </Link>
        </div>
      </div>

      <div className="flex items-baseline gap-1.5 text-sm font-light whitespace-nowrap shrink-0">
        <span className="text-red font-medium">
          {formatPoints(player.points)}
        </span>
        <span className="text-text-gray text-xs sm:text-sm">
          {t('leaderboard.pointsUnit')}
        </span>
      </div>
    </div>
  );
}

export default PlayerRow;
