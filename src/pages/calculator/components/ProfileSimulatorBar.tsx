import { RotateCcw, Trash2, User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../components/button/Button';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import Card from '../../../components/card/Card';
import {
  RoutePage,
  type IPlayerDetails,
  type IPlayerSummary,
} from '../../../types';
import LoadedProfileSummary from './LoadedProfileSummary';
import PlayerPickerDropdown from './PlayerPickerDropdown';

interface ProfileSimulatorBarProps {
  players: IPlayerSummary[];
  isPlayersLoading: boolean;
  loadedProfile: IPlayerDetails | null;
  isLoadingProfile: boolean;
  isModified: boolean;
  hasAnyDemons: boolean;
  isAuthenticated: boolean;
  myPlayerId: string | null;
  onSelectPlayer: (playerId: string) => void;
  onLoadMyProfile: () => void;
  onResetToLoaded: () => void;
  onClearAll: () => void;
}

export function ProfileSimulatorBar({
  players,
  isPlayersLoading,
  loadedProfile,
  isLoadingProfile,
  isModified,
  hasAnyDemons,
  isAuthenticated,
  myPlayerId,
  onSelectPlayer,
  onLoadMyProfile,
  onResetToLoaded,
  onClearAll,
}: ProfileSimulatorBarProps) {
  const { t } = useTranslation();

  return (
    <Card variant="box" className="p-5 sm:p-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <LoadedProfileSummary
          loadedProfile={loadedProfile}
          isLoadingProfile={isLoadingProfile}
        />

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {isAuthenticated ? (
            <Button
              variant={
                myPlayerId && loadedProfile?.id === myPlayerId
                  ? 'surface'
                  : 'primary'
              }
              size="sm"
              onClick={onLoadMyProfile}
              disabled={isLoadingProfile}
              leftIcon={<UserIcon size={14} />}
              title={
                !myPlayerId
                  ? t('calculator.profileBar.noLinkedPlayer')
                  : undefined
              }
              className="h-10 px-4"
            >
              {t('calculator.profileBar.loadMyProfile')}
            </Button>
          ) : (
            <Link
              to={RoutePage.LOGIN}
              className={getButtonClasses('outline', 'sm', 'h-10 px-4')}
            >
              <UserIcon size={14} />
              <span>{t('calculator.profileBar.signInHint')}</span>
            </Link>
          )}

          <PlayerPickerDropdown
            players={players}
            isLoading={isPlayersLoading}
            selectedPlayerId={loadedProfile?.id ?? null}
            selectedPlayerName={loadedProfile?.name ?? null}
            onSelectPlayer={onSelectPlayer}
          />

          {loadedProfile && isModified && (
            <Button
              variant="surface"
              size="sm"
              onClick={onResetToLoaded}
              leftIcon={<RotateCcw size={13} />}
              className="h-10 px-4"
            >
              {t('calculator.profileBar.resetToLoaded')}
            </Button>
          )}

          {(loadedProfile || hasAnyDemons) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClearAll}
              leftIcon={<Trash2 size={13} />}
              className="h-10 px-3.5"
            >
              {t('calculator.profileBar.clearAll')}
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

export default ProfileSimulatorBar;
