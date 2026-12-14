import { useMemo } from 'react';
import { useFetchAllDemons } from '../../hooks/demons/useFetchAllDemons';
import { useFetchEvents } from '../../hooks/events/useFetchEvents';
import { useFetchAllPlayers } from '../../hooks/players/useFetchAllPlayers';
import HomeEventsCarousel from './components/HomeEventsCarousel';
import HomeFeatureCards from './components/HomeFeatureCards';
import HomeHeroSection from './components/HomeHeroSection';
import HomeRecentDemons from './components/HomeRecentDemons';

export function Home() {
  const { data: demons = [], isLoading: isDemonsLoading } = useFetchAllDemons();
  const { data: players = [] } = useFetchAllPlayers();
  const { data: events = [], isLoading: isEventsLoading } = useFetchEvents();

  const totalPoints = useMemo(
    () => players.reduce((sum, p) => sum + p.points, 0),
    [players],
  );

  return (
    <div className="flex flex-col">
      <HomeHeroSection
        playersCount={players.length}
        demonsCount={demons.length}
        totalPoints={totalPoints}
      />

      <div className="bgdl-container py-10 sm:py-14 flex flex-col gap-12 sm:gap-14">
        <HomeEventsCarousel events={events} isLoading={isEventsLoading} />
        <HomeFeatureCards />
        <HomeRecentDemons demons={demons} isLoading={isDemonsLoading} />
      </div>
    </div>
  );
}

export default Home;
