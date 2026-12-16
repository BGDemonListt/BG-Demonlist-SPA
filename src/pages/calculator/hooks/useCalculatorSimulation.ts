import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFetchAllDemons } from '../../../hooks/demons/useFetchAllDemons';
import { useFetchAllPlayers } from '../../../hooks/players/useFetchAllPlayers';
import { calculateSimulationMetrics } from '../utils/calculator';
import { computeProfileBaselineOffset } from '../utils/demonTiers';
import { useDemonEdits } from './useDemonEdits';
import { useProfileLoader } from './useProfileLoader';

export function useCalculatorSimulation() {
  const { t } = useTranslation();
  const profileLoader = useProfileLoader();
  const { loadedProfile } = profileLoader;

  const {
    data: allDemons = [],
    isLoading: isDemonsLoading,
    isError: isDemonsError,
  } = useFetchAllDemons();
  const { data: allPlayers = [], isLoading: isPlayersLoading, isError: isPlayersError, refetch: refetchPlayers } =
    useFetchAllPlayers();

  const baseDemons = useMemo(
    () => loadedProfile?.completedDemons ?? [],
    [loadedProfile],
  );

  const edits = useDemonEdits(baseDemons);

  const baselineOffset = useMemo(
    () => (loadedProfile ? computeProfileBaselineOffset(loadedProfile) : 0),
    [loadedProfile],
  );

  const isModified = Boolean(
    loadedProfile &&
      (edits.addedIds.size > 0 || edits.removedFromLoadedIds.size > 0),
  );

  const metrics = useMemo(
    () =>
      calculateSimulationMetrics({
        simulatedDemons: edits.simulatedDemons,
        loadedProfile,
        baselineOffset,
        rankedPlayers: allPlayers,
        customProfileName: t('calculator.standings.customPlayerName'),
      }),
    [edits.simulatedDemons, loadedProfile, baselineOffset, allPlayers, t],
  );

  const handleSelectPlayer = (playerId: string) => {
    edits.resetEdits();
    profileLoader.selectPlayer(playerId);
  };

  const handleLoadMyProfile = () => {
    if (profileLoader.loadMyProfile()) {
      edits.resetEdits();
    }
  };

  const handleClearAll = () => {
    edits.resetEdits();
    profileLoader.clearProfileSelection();
  };

  return {
    allDemons,
    isDemonsLoading,
    isDemonsError,
    allPlayers,
    isPlayersLoading,
    isPlayersError,
    retryPlayers: () => void refetchPlayers(),
    loadedProfile,
    isLoadingProfile: profileLoader.isLoadingProfile,
    isAuthenticated: profileLoader.isAuthenticated,
    myPlayerId: profileLoader.myPlayerId,
    simulatedDemons: edits.simulatedDemons,
    simulatedIds: edits.simulatedIds,
    addedIds: edits.addedIds,
    removedFromLoadedIds: edits.removedFromLoadedIds,
    baselineOffset,
    isModified,
    metrics,
    handleSelectPlayer,
    handleLoadMyProfile,
    handleResetToLoaded: edits.resetEdits,
    handleClearAll,
    handleRemoveDemon: edits.removeDemon,
    handleToggleDemon: edits.toggleDemon,
  };
}
