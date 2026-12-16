import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import QueryError from '../../../components/query-error/QueryError';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import Skeleton from '../../../components/skeleton/Skeleton';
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

      {isError ? (
        <QueryError onRetry={onRetry} />
      ) : isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[156px] w-full rounded-2xl" />
          ))}
        </div>
      ) : demons.length === 0 ? (
        <p className="text-text-gray text-center py-8">{t('home.noDemons')}</p>
      ) : (
        <div className="flex flex-col gap-4">
          {demons.map((demon) => (
            <DemonBannerCard key={demon.id} demon={demon} />
          ))}
        </div>
      )}
    </section>
  );
}

export default HomeRecentDemons;
