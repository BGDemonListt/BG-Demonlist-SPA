import { User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import Spinner from '../../../components/spinner/Spinner';
import {
  buildPlayerProfileRoute,
  type IPlayerDetails,
} from '../../../types';
import { formatPoints } from '../../../utils';

interface LoadedProfileSummaryProps {
  loadedProfile: IPlayerDetails | null;
  isLoadingProfile: boolean;
}

export function LoadedProfileSummary({
  loadedProfile,
  isLoadingProfile,
}: LoadedProfileSummaryProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
      {loadedProfile ? (
        <div className="w-11 h-11 rounded-xl bg-content-box border border-box-outline flex items-center justify-center shrink-0">
          <RegionFlag region={loadedProfile.region} size="md" />
        </div>
      ) : (
        <div className="w-11 h-11 rounded-xl bg-box-red border border-box-red-outline flex items-center justify-center text-red shrink-0">
          <UserIcon size={20} />
        </div>
      )}

      <div className="min-w-0">
        {isLoadingProfile ? (
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Spinner size="sm" />
            <span>{t('calculator.profileBar.loadingProfile')}</span>
          </div>
        ) : loadedProfile ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-text-gray">
                {t('calculator.profileBar.simulatingLabel')}:
              </span>
              <Link
                to={buildPlayerProfileRoute(loadedProfile.id)}
                className="text-base sm:text-lg font-semibold text-white hover:text-red underline decoration-dotted underline-offset-4 decoration-box-outline transition-colors truncate"
              >
                {loadedProfile.name}
              </Link>
            </div>
            <p className="text-xs sm:text-sm text-text-gray mt-0.5">
              {loadedProfile.position !== null
                ? t('calculator.profileBar.currentStats', {
                    rank: loadedProfile.position,
                    points: formatPoints(loadedProfile.points),
                  })
                : t('calculator.profileBar.currentStatsUnranked', {
                    points: formatPoints(loadedProfile.points),
                  })}
            </p>
          </>
        ) : (
          <>
            <h2 className="text-base sm:text-lg font-semibold text-white">
              {t('calculator.profileBar.customTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-text-gray mt-0.5">
              {t('calculator.profileBar.customSubtitle')}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default LoadedProfileSummary;
