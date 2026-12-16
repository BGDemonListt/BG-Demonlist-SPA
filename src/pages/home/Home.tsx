import { useTranslation } from 'react-i18next';
import DemonBannerCard from '../../components/demon-banner-card/DemonBannerCard';
import QueryError from '../../components/query-error/QueryError';
import SectionBanner from '../../components/section-banner/SectionBanner';
import Skeleton from '../../components/skeleton/Skeleton';
import { useFetchDemons } from '../../hooks/demons/useFetchDemons';
import { DemonSort } from '../../types';
import HomeStats from './components/HomeStats';

export default function Home() {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useFetchDemons({ sort: DemonSort.NEWEST, size: 5 });
  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6">
      <SectionBanner title={t('home.title')} as="h1" />
      <HomeStats />
      <SectionBanner title={t('home.recentDemons')} as="h2" />
      {isError ? <QueryError onRetry={() => void refetch()} /> : isLoading ? (
        <Skeleton className="h-40 w-full rounded-2xl" />
      ) : data?.content.length ? (
        data.content.map((demon) => <DemonBannerCard key={demon.id} demon={demon} />)
      ) : <p className="text-text-gray text-center py-8">{t('home.noDemons')}</p>}
    </div>
  );
}
