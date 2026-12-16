import { useFetchBadges } from '../../hooks/badges/useFetchBadges';
import { useFetchDemonOptions } from '../../hooks/demons/useFetchDemonOptions';
import { useFetchDemons } from '../../hooks/demons/useFetchDemons';
import { useFetchEvents } from '../../hooks/events/useFetchEvents';
import { useFetchStats } from '../../hooks/stats/useFetchStats';
import { DemonSort } from '../../types';
import HomeEventsCarousel from './components/HomeEventsCarousel';
import HomeFeatureCards from './components/HomeFeatureCards';
import HomeHeroSection from './components/HomeHeroSection';
import HomeRecentDemons from './components/HomeRecentDemons';

export function Home() {
  const { data: stats, isLoading: isStatsLoading } = useFetchStats();
  const {
    data: recentPage,
    isLoading: isDemonsLoading,
    isError: isDemonsError,
    refetch: refetchDemons,
  } = useFetchDemons({ sort: DemonSort.NEWEST, size: 5 });
  const {
    data: eventsPage,
    isLoading: isEventsLoading,
    isError: isEventsError,
    refetch: refetchEvents,
  } = useFetchEvents({ page: 1, size: 10 });
  const { data: demonOptions = [] } = useFetchDemonOptions();
  const { data: badges = [] } = useFetchBadges();

  return (
    <div className="flex flex-col">
      <HomeHeroSection stats={stats} isStatsLoading={isStatsLoading} />

      <div className="bgdl-container py-10 sm:py-14 flex flex-col gap-12 sm:gap-14">
        <HomeEventsCarousel
          events={eventsPage?.content ?? []}
          demons={demonOptions}
          badges={badges}
          isLoading={isEventsLoading}
          isError={isEventsError}
          onRetry={() => void refetchEvents()}
        />
        <HomeFeatureCards />
        <HomeRecentDemons
          demons={recentPage?.content ?? []}
          isLoading={isDemonsLoading}
          isError={isDemonsError}
          onRetry={() => void refetchDemons()}
        />
      </div>
    </div>
  );
}

export default Home;
