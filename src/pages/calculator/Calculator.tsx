import { useTranslation } from 'react-i18next';
import SectionBanner from '../../components/section-banner/SectionBanner';
import QueryError from '../../components/query-error/QueryError';
import Skeleton from '../../components/skeleton/Skeleton';
import SkeletonLoading from '../../components/skeleton/SkeletonLoading';
import CalculatorStatsBar from './components/CalculatorStatsBar';
import DemonCatalogPanel from './components/DemonCatalogPanel';
import ProfileSimulatorBar from './components/ProfileSimulatorBar';
import SimulatedDemonsPanel from './components/SimulatedDemonsPanel';
import StandingsPreviewCard from './components/StandingsPreviewCard';
import { useCalculatorSimulation } from './hooks/useCalculatorSimulation';

export function Calculator() {
  const { t } = useTranslation();
  const {
    allDemons,
    isDemonsLoading,
    isDemonsError,
    allPlayers,
    isPlayersLoading,
    isPlayersError,
    retryPlayers,
    loadedProfile,
    isLoadingProfile,
    isAuthenticated,
    myPlayerId,
    simulatedDemons,
    simulatedIds,
    addedIds,
    removedFromLoadedIds,
    baselineOffset,
    isModified,
    metrics,
    handleSelectPlayer,
    handleLoadMyProfile,
    handleResetToLoaded,
    handleClearAll,
    handleRemoveDemon,
    handleToggleDemon,
  } = useCalculatorSimulation();

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5 sm:gap-6">
      <SectionBanner title={t('calculator.title')} as="h1" />

      <ProfileSimulatorBar
        players={allPlayers}
        isPlayersLoading={isPlayersLoading}
        loadedProfile={loadedProfile}
        isLoadingProfile={isLoadingProfile}
        isModified={isModified}
        hasAnyDemons={simulatedDemons.length > 0}
        isAuthenticated={isAuthenticated}
        myPlayerId={myPlayerId}
        onSelectPlayer={handleSelectPlayer}
        onLoadMyProfile={handleLoadMyProfile}
        onResetToLoaded={handleResetToLoaded}
        onClearAll={handleClearAll}
      />

      <CalculatorStatsBar
        metrics={metrics}
        hasLoadedProfile={Boolean(loadedProfile)}
        originalRank={loadedProfile?.position ?? null}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6 items-stretch">
        <SimulatedDemonsPanel
          demons={simulatedDemons}
          addedIds={addedIds}
          removedCount={removedFromLoadedIds.size}
          baselineOffset={baselineOffset}
          hasLoadedProfile={Boolean(loadedProfile)}
          onRemoveDemon={handleRemoveDemon}
        />

        <DemonCatalogPanel
          allDemons={allDemons}
          isLoading={isDemonsLoading}
          isError={isDemonsError}
          simulatedIds={simulatedIds}
          removedFromLoadedIds={removedFromLoadedIds}
          onToggleDemon={handleToggleDemon}
        />
      </div>

      {isPlayersError ? <QueryError onRetry={retryPlayers} /> : isPlayersLoading ? (
        <SkeletonLoading><Skeleton className="h-[260px] rounded-2xl" /></SkeletonLoading>
      ) : (
        <div className="bgdl-skeleton-reveal">
          <StandingsPreviewCard
            standingsWindow={metrics.standingsWindow}
            nextRankGap={metrics.nextRankGap}
            projectedRank={metrics.projectedRank}
          />
        </div>
      )}
    </div>
  );
}

export default Calculator;
