import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import { SelectInput, TextArea, TextInput } from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import SearchInput from '../../../../components/search-input/SearchInput';
import { useFetchDemonOptions } from '../../../../hooks/demons/useFetchDemonOptions';
import { useFetchPlayerLookup } from '../../../../hooks/players/useFetchPlayerLookup';
import { useCreateAcceptedRecord } from '../../../../hooks/records/useCreateAcceptedRecord';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';
import {
  createAdminRecordSchema,
  type AdminRecordFormValues,
} from '../../../../validations';

interface AddAcceptedRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddAcceptedRecordModal({
  isOpen,
  onClose,
}: AddAcceptedRecordModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [playerSearch, setPlayerSearch] = useState('');
  const debouncedPlayerSearch = useDebouncedValue(playerSearch, 250);
  const { data: demons = [] } = useFetchDemonOptions();
  const { data: playersPage } = useFetchPlayerLookup(
    { name: debouncedPlayerSearch, page: 1, size: 50 },
    isOpen,
  );
  const createAccepted = useCreateAcceptedRecord();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(createAdminRecordSchema(t)),
    defaultValues: {
      playerId: '',
      demonId: '',
      progress: 100,
      youtubeUrl: '',
      rawFootageUrl: '',
      description: '',
    },
  });

  const onSubmit = async (values: AdminRecordFormValues) => {
    try {
      await createAccepted.mutateAsync({
        playerId: values.playerId,
        demonId: values.demonId,
        progress: values.progress,
        youtubeUrl: values.youtubeUrl,
        rawFootageUrl: values.rawFootageUrl,
        description: values.description || '',
      });
      emitToast(t('admin.records.addedToast'), 'success');
      reset();
      setPlayerSearch('');
      onClose();
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('admin.records.addAcceptedTitle')}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <SearchInput
          value={playerSearch}
          onChange={setPlayerSearch}
          onClear={() => setPlayerSearch('')}
          placeholder={t('leaderboard.searchPlaceholder')}
          clearAriaLabel={t('leaderboard.clearSearch')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <SelectInput
            label={t('admin.records.playerLabel')}
            placeholder={t('admin.records.selectPlayer')}
            error={errors.playerId?.message}
            options={(playersPage?.content ?? []).map((p) => ({
              value: p.id,
              label: `${p.name}${p.position ? ` (#${p.position})` : ''}`,
            }))}
            {...register('playerId')}
          />

          <SelectInput
            label={t('submitRecord.levelLabel')}
            placeholder={t('submitRecord.selectDemonPlaceholder')}
            error={errors.demonId?.message}
            options={demons.map((d) => ({
              value: d.id,
              label: `#${d.position} ${d.name}`,
            }))}
            {...register('demonId')}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4">
          <TextInput
            type="number"
            min={1}
            max={100}
            label={t('admin.records.progressLabel')}
            error={errors.progress?.message}
            {...register('progress')}
          />
          <TextInput
            type="url"
            label={t('submitRecord.videoLabel')}
            placeholder="https://www.youtube.com/watch?v=..."
            error={errors.youtubeUrl?.message}
            {...register('youtubeUrl')}
          />
        </div>

        <TextInput
          type="url"
          label={t('submitRecord.rawFootageLabel')}
          placeholder="https://drive.google.com/..."
          error={errors.rawFootageUrl?.message}
          {...register('rawFootageUrl')}
        />
        <TextArea
          rows={2}
          label={t('submitRecord.notesLabel')}
          error={errors.description?.message}
          {...register('description')}
        />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t('settings.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={createAccepted.isPending}>
            {t('admin.records.addAcceptedButton')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default AddAcceptedRecordModal;
