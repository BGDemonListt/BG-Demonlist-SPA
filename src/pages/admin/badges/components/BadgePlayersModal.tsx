import { Award, UserMinus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import BadgeIcon from '../../../../components/badge-icon/BadgeIcon';
import Button from '../../../../components/button/Button';
import {
  createRankedSortCriteria,
  SelectInput,
} from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import { useAwardBadge } from '../../../../hooks/badges/useAwardBadge';
import { useRevokeBadge } from '../../../../hooks/badges/useRevokeBadge';
import { useFetchPlayerDetails } from '../../../../hooks/players/useFetchPlayerDetails';
import { useFetchPlayerLookup } from '../../../../hooks/players/useFetchPlayerLookup';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import type { IBadge, IPlayerLookup } from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';

interface BadgePlayersModalProps {
  badge: IBadge | null;
  onClose: () => void;
}

export function BadgePlayersModal({ badge, onClose }: BadgePlayersModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);
  const [selectedPlayerId, setSelectedPlayerId] = useState('');

  const { data: playersPage, isFetching } = useFetchPlayerLookup(
    { name: debouncedSearch, page: 1, size: 50 },
    Boolean(badge),
  );
  const { data: playerDetails } = useFetchPlayerDetails(selectedPlayerId || undefined);
  const awardBadge = useAwardBadge();
  const revokeBadge = useRevokeBadge();

  const sortCriteria = useMemo(
    () =>
      createRankedSortCriteria<IPlayerLookup>(
        t,
        (meta) => meta?.position,
        (opt) => opt.meta?.name ?? opt.label,
      ),
    [t],
  );

  const playerOptions = useMemo(
    () =>
      (playersPage?.content ?? []).map((p) => ({
        value: p.id,
        label: `${p.name}${p.position ? ` (#${p.position})` : ''}`,
        searchText: p.name,
        meta: p,
      })),
    [playersPage],
  );

  if (!badge) return null;

  const hasBadge = Boolean(playerDetails?.badges?.some((b) => b.id === badge.id));
  const isBusy = awardBadge.isPending || revokeBadge.isPending;

  const handleAward = async () => {
    if (!selectedPlayerId) return;
    try {
      await awardBadge.mutateAsync({ badgeId: badge.id, playerId: selectedPlayerId });
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const handleRevoke = async () => {
    if (!selectedPlayerId) return;
    try {
      await revokeBadge.mutateAsync({ badgeId: badge.id, playerId: selectedPlayerId });
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <Modal isOpen={Boolean(badge)} onClose={onClose} title={t('admin.badges.managePlayersTitle')} size="md">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-xl bg-content-box border border-box-outline px-4 py-3">
          <BadgeIcon badge={badge} size={22} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{badge.name}</p>
            <p className="text-xs text-text-gray font-mono truncate">{badge.code}</p>
          </div>
        </div>

        <SelectInput<IPlayerLookup>
          label={t('admin.records.playerLabel')}
          placeholder={t('admin.records.selectPlayer')}
          value={selectedPlayerId}
          onValueChange={setSelectedPlayerId}
          onSearchChange={setSearch}
          serverFiltered
          isLoading={isFetching}
          isClearable
          sortCriteria={sortCriteria}
          options={playerOptions}
        />

        {selectedPlayerId && playerDetails && (
          <p className="text-xs text-text-gray">
            {hasBadge
              ? t('admin.badges.playerHasBadge', { name: playerDetails.name })
              : t('admin.badges.playerMissingBadge', { name: playerDetails.name })}
          </p>
        )}

        <div className="flex justify-end gap-2.5 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t('settings.cancel')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!selectedPlayerId || isBusy}
            isLoading={revokeBadge.isPending}
            leftIcon={<UserMinus size={14} />}
            onClick={() => void handleRevoke()}
          >
            {t('admin.badges.revokeButton')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!selectedPlayerId || isBusy}
            isLoading={awardBadge.isPending}
            leftIcon={<Award size={14} />}
            onClick={() => void handleAward()}
          >
            {t('admin.badges.awardButton')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default BadgePlayersModal;
