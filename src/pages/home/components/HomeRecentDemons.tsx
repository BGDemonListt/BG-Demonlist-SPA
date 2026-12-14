import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import Skeleton from '../../../components/skeleton/Skeleton';
import { RoutePage, type IDemonSummary } from '../../../types';

const FEATURED_RECENT_ORDER = [1, 152, 2, 3, 7];

interface HomeRecentDemonsProps {
  demons: IDemonSummary[];
  isLoading: boolean;
}

export function HomeRecentDemons({ demons, isLoading }: HomeRecentDemonsProps) {
  const { t } = useTranslation();

  const recentDemons = useMemo(() => {
    if (demons.length === 0) return [];
    const byPosition = new Map(demons.map((d) => [d.position, d]));
    const picked: IDemonSummary[] = [];

    for (const pos of FEATURED_RECENT_ORDER) {
      const match = byPosition.get(pos);
      if (match) picked.push(match);
    }

    for (const demon of demons) {
      if (picked.length >= 5) break;
      if (!picked.some((p) => p.id === demon.id)) {
        picked.push(demon);
      }
    }

    return picked.slice(0, 5);
  }, [demons]);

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

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <Skeleton key={idx} className="h-[156px] w-full rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {recentDemons.map((demon) => (
            <DemonBannerCard key={demon.id} demon={demon} />
          ))}
        </div>
      )}
    </section>
  );
}

export default HomeRecentDemons;
