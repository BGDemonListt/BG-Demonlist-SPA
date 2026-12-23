import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFetchAllDemons } from '../../../hooks/demons/useFetchAllDemons';
import { usePreviewMapPackBonus } from '../../../hooks/map-packs/useMapPacks';
import { useFetchAllPlayers } from '../../../hooks/players/useFetchAllPlayers';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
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
  const playerId = loadedProfile?.id;
  const previewRequest = useMemo(() => ({
    playerId,
    addedDemonIds: [...edits.addedIds].sort(),
    removedDemonIds: [...edits.removedFromLoadedIds].sort(),
  }), [playerId, edits.addedIds, edits.removedFromLoadedIds]);
  const debouncedPreview = useDebouncedValue(previewRequest, 180);
  const bonusPreview = usePreviewMapPackBonus(debouncedPreview);
  const isBonusLoading = previewRequest !== debouncedPreview || bonusPreview.isLoading;
  const mapPackBonusPoints = bonusPreview.data?.projectedBonusPoints ?? 0;
  const currentBonusPoints = bonusPreview.data?.currentBonusPoints ?? 0;

  const baselineOffset = useMemo(
    () => (loadedProfile ? computeProfileBaselineOffset(loadedProfile, currentBonusPoints) : 0),
    [loadedProfile, currentBonusPoints],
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
        mapPackBonusPoints,
        rankedPlayers: allPlayers,
        customProfileName: t('calculator.standings.customPlayerName'),
      }),
    [edits.simulatedDemons, loadedProfile, baselineOffset, mapPackBonusPoints, allPlayers, t],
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
    mapPackBonusPoints,
    isBonusLoading,
    isBonusError: bonusPreview.isError,
    retryBonus: () => void bonusPreview.refetch(),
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
