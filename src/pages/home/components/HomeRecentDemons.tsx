import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import QueryError from '../../../components/query-error/QueryError';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { DemonRowsSkeleton } from '../../PageSkeletons';
import { RoutePage, type IDemonSummary } from '../../../types';

interface HomeRecentDemonsProps {
  demons: IDemonSummary[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export function HomeRecentDemons({
  demons,
  isLoading,
  isError,
  onRetry,
}: HomeRecentDemonsProps) {
  const { t } = useTranslation();

  return (
    <section className="flex flex-col gap-5">
      <SectionBanner
        title={t('home.recentDemons.title')}
        as="h2"
        align="left"
        action={
          <Link to={RoutePage.DEMON_LIST} className={getButtonClasses('outline')}>
            {t('home.recentDemons.viewList')}
          </Link>
        }
      />

      <SkeletonHandoff isLoading={isLoading} fallback={<DemonRowsSkeleton count={5} />}>
        {isError ? (
          <QueryError onRetry={onRetry} />
        ) : demons.length === 0 ? (
          <p className="text-text-gray text-center py-8">{t('home.noDemons')}</p>
        ) : (
          <div className="flex flex-col gap-4">
            {demons.map((demon) => (
              <DemonBannerCard key={demon.id} demon={demon} />
            ))}
          </div>
        )}
      </SkeletonHandoff>
    </section>
  );
}

export default HomeRecentDemons;
