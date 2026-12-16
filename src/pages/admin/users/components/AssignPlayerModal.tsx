import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import { SelectInput } from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import { useFetchPlayerLookup } from '../../../../hooks/players/useFetchPlayerLookup';
import { useAssignPlayerToUser } from '../../../../hooks/users/useAssignPlayerToUser';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import type { IAdminUser } from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';

interface AssignPlayerModalProps {
  user: IAdminUser | null;
  onClose: () => void;
}

export function AssignPlayerModal({ user, onClose }: AssignPlayerModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [selectedPlayerId, setSelectedPlayerId] = useState('');
  const { data: playersPage } = useFetchPlayerLookup(
    { unownedOnly: true, page: 1, size: 100 },
    Boolean(user),
  );
  const assignPlayer = useAssignPlayerToUser();

  const handleAssign = async () => {
    if (!user || !selectedPlayerId) return;
    try {
      await assignPlayer.mutateAsync({
        userId: user.id,
        playerId: selectedPlayerId,
      });
      emitToast(t('admin.users.playerAssignedToast'), 'success');
      setSelectedPlayerId('');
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
      <div className="flex flex-col gap-5">
        <SelectInput
          label={t('admin.records.playerLabel')}
          placeholder={t('admin.records.selectPlayer')}
          value={selectedPlayerId}
          onChange={(e) => setSelectedPlayerId(e.target.value)}
          options={(playersPage?.content ?? []).map((p) => ({
            value: p.id,
            label: `${p.name}${p.position ? ` (#${p.position})` : ''}`,
          }))}
        />

        <div className="flex justify-end gap-3">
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
