import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import {
  createRankedSortCriteria,
  SelectInput,
} from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import { useFetchPlayerLookup } from '../../../../hooks/players/useFetchPlayerLookup';
import { useAssignPlayerToUser } from '../../../../hooks/users/useAssignPlayerToUser';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import type { IAdminUser, IPlayerLookup } from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';

interface AssignPlayerModalProps {
  user: IAdminUser | null;
  onClose: () => void;
}

export function AssignPlayerModal({ user, onClose }: AssignPlayerModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const { data: playersPage, isFetching } = useFetchPlayerLookup(
    { name: debouncedSearch, unownedOnly: true, page: 1, size: 50 },
    Boolean(user),
  );
  const assignPlayer = useAssignPlayerToUser();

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

  const handleAssign = async () => {
    if (!user || !selectedPlayerId) return;
    try {
      await assignPlayer.mutateAsync({
        userId: user.id,
        playerId: selectedPlayerId,
      });
      setSelectedPlayerId('');
      setSearch('');
      onClose();
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <Modal
      isOpen={Boolean(user)}
      onClose={onClose}
      title={t('admin.users.assignPlayerTitle', { name: user?.name ?? '' })}
      size="sm"
    >
      <div className="flex flex-col gap-4">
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

        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t('settings.cancel')}
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            disabled={!selectedPlayerId}
            isLoading={assignPlayer.isPending}
            onClick={() => void handleAssign()}
          >
            {t('admin.users.assignButton')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export default AssignPlayerModal;
