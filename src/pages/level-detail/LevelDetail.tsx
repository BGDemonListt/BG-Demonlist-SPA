import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { getButtonClasses } from '../../components/button/buttonStyles';
import Card from '../../components/card/Card';
import DemonBannerCard from '../../components/demon-banner-card/DemonBannerCard';
import Skeleton from '../../components/skeleton/Skeleton';
import { useFetchDemonByLevelId } from '../../hooks/demons/useFetchDemonByLevelId';
import { RoutePage } from '../../types';
import { demonDetailsToSummary } from '../../utils';
import LevelMediaAndInfo from './components/LevelMediaAndInfo';
import LevelStatsBar from './components/LevelStatsBar';
import LevelVictorsTable from './components/LevelVictorsTable';

export function LevelDetail() {
  const { t } = useTranslation();
  const { levelId: levelIdParam } = useParams();
  const numericLevelId = Number(levelIdParam);

  const { data: demon, isLoading, isError } =
    useFetchDemonByLevelId(numericLevelId);

  if (isLoading) {
    return (
      <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5">
        <Skeleton className="h-[160px] w-full rounded-2xl" />
        <Skeleton className="h-[118px] w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-[500px_1fr] gap-5">
          <Skeleton className="h-[278px] w-full rounded-2xl" />
          <Skeleton className="h-[278px] w-full rounded-2xl" />
        </div>
        <Skeleton className="h-[220px] w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !demon) {
    return (
      <section className="bgdl-container py-16 flex items-center justify-center min-h-[60vh]">
        <Card
          variant="box"
          className="w-full max-w-lg p-8 sm:p-10 flex flex-col items-center text-center gap-4"
        >
          <h1 className="text-2xl font-semibold text-white">
            {t('levelDetail.notFoundTitle')}
          </h1>
          <p className="text-sm text-text-gray">
            {t('levelDetail.notFoundDescription')}
          </p>
          <Link
            to={RoutePage.DEMON_LIST}
            className={getButtonClasses('primary', 'md', 'mt-2')}
          >
            <ArrowLeft size={16} />
            <span>{t('levelDetail.backToList')}</span>
          </Link>
        </Card>
      </section>
    );
  }

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6">
      <DemonBannerCard
        demon={demonDetailsToSummary(demon)}
        disableLink
        hideRank
        titleAs="h1"
      />

      <LevelStatsBar demon={demon} />

      <LevelMediaAndInfo demon={demon} />

      <LevelVictorsTable demon={demon} />
    </div>
  );
}

export default LevelDetail;
