import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { getButtonClasses } from '../../components/button/buttonStyles';
import Card from '../../components/card/Card';
import DemonBannerCard from '../../components/demon-banner-card/DemonBannerCard';
import SkeletonHandoff from '../../components/skeleton/SkeletonHandoff';
import { useFetchDemonByLevelId } from '../../hooks/demons/useFetchDemonByLevelId';
import LevelRecords from './components/LevelRecords';
import { RoutePage } from '../../types';
import { demonDetailsToSummary } from '../../utils';
import { LevelDetailSkeleton } from '../PageSkeletons';

export function LevelDetail() {
  const { t } = useTranslation();
  const { levelId: levelIdParam } = useParams();
  const numericLevelId = Number(levelIdParam);

  const { data: demon, isLoading, isError } =
    useFetchDemonByLevelId(numericLevelId);

  return (
    <SkeletonHandoff isLoading={isLoading} fallback={<LevelDetailSkeleton />}>
      {isError || !demon ? (
        <section className="bgdl-container py-16 flex items-center justify-center min-h-[60vh]">
          <Card variant="box" className="w-full max-w-lg p-8 sm:p-10 flex flex-col items-center text-center gap-4">
            <h1 className="text-2xl font-semibold text-white">{t('levelDetail.notFoundTitle')}</h1>
            <p className="text-sm text-text-gray">{t('levelDetail.notFoundDescription')}</p>
            <Link to={RoutePage.DEMON_LIST} className={getButtonClasses('primary', 'md', 'mt-2')}>
              <ArrowLeft size={16} />
              <span>{t('levelDetail.backToList')}</span>
            </Link>
          </Card>
        </section>
      ) : (
        <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6">
          <DemonBannerCard demon={demonDetailsToSummary(demon)} disableLink hideRank titleAs="h1" />
          <LevelRecords key={demon.id} demon={demon} />
        </div>
      )}
    </SkeletonHandoff>
  );
}

export default LevelDetail;
