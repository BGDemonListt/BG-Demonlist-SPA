import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { useAuth } from '../../../contexts/AuthContext';
import { useFetchPlayerDetails } from '../../../hooks/players/useFetchPlayerDetails';
import { useToastNotification } from '../../../hooks/useToastNotification';

export function useProfileLoader() {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const { emitToast } = useToastNotification();
  const [searchParams, setSearchParams] = useSearchParams();

  const [requestedPlayerId, setRequestedPlayerId] = useState<string | null>(
    () => searchParams.get('player'),
  );

  const lastErrorPlayerIdRef = useRef<string | null>(null);

  const {
    data: fetchedPlayerDetails,
    isFetching: isProfileFetching,
    isError: isProfileError,
  } = useFetchPlayerDetails(requestedPlayerId ?? undefined);

  const loadedProfile =
    requestedPlayerId &&
    !isProfileError &&
    fetchedPlayerDetails?.id === requestedPlayerId
      ? fetchedPlayerDetails
      : null;

  useEffect(() => {
    if (
      isProfileError &&
      requestedPlayerId &&
      lastErrorPlayerIdRef.current !== requestedPlayerId
    ) {
      lastErrorPlayerIdRef.current = requestedPlayerId;
      emitToast(t('calculator.profileBar.profileLoadError'), 'error');
    }
  }, [isProfileError, requestedPlayerId, emitToast, t]);

  const selectPlayer = (playerId: string) => {
    lastErrorPlayerIdRef.current = null;
    setRequestedPlayerId(playerId);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('player', playerId);
      return next;
    });
  };

  const loadMyProfile = () => {
    if (!user?.playerId) {
      return false;
    }
    selectPlayer(user.playerId);
    return true;
  };

  const clearProfileSelection = () => {
    lastErrorPlayerIdRef.current = null;
    setRequestedPlayerId(null);
    setSearchParams((prev) => {
      if (!prev.has('player')) return prev;
      const next = new URLSearchParams(prev);
      next.delete('player');
      return next;
    });
  };

  return {
    loadedProfile,
    isLoadingProfile:
      Boolean(requestedPlayerId) && !isProfileError && isProfileFetching,
    isAuthenticated,
    myPlayerId: user?.playerId ?? null,
    selectPlayer,
    loadMyProfile,
    clearProfileSelection,
  };
}
