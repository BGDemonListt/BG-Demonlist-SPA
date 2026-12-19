import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import {
  createAlphaSortCriteria,
  SelectInput,
  TextInput,
} from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import { useCreatePlayer } from '../../../../hooks/players/useCreatePlayer';
import { useFetchRegions } from '../../../../hooks/players/useFetchRegions';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import {
  extractApiErrorMessage,
  getRegionDisplayName,
  wasErrorToasted,
} from '../../../../utils';
import {
  createUnownedPlayerSchema,
  type UnownedPlayerFormValues,
} from '../../../../validations';

interface CreatePlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreatePlayerModal({ isOpen, onClose }: CreatePlayerModalProps) {
  const { t, i18n } = useTranslation();
  const { emitToast } = useToastNotification();
  const { data: regions = [] } = useFetchRegions();
  const createPlayer = useCreatePlayer();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UnownedPlayerFormValues>({
    resolver: zodResolver(createUnownedPlayerSchema(t)),
    defaultValues: { name: '', region: '' },
  });

  const sortCriteria = useMemo(() => createAlphaSortCriteria(t), [t]);
  const regionOptions = useMemo(
    () =>
      regions.map((r) => ({
        value: r.code,
        label: getRegionDisplayName(r, i18n.language),
        searchText: `${r.name} ${r.nameBg ?? ''} ${r.code}`,
      })),
    [regions, i18n.language],
  );

  const onSubmit = async (values: UnownedPlayerFormValues) => {
    try {
      await createPlayer.mutateAsync({
        name: values.name,
        region: values.region || null,
      });
      reset();
      onClose();
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t('admin.claims.createPlayerTitle')} size="sm">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <TextInput
          label={t('auth.fields.username')}
          placeholder={t('auth.placeholders.username')}
          error={errors.name?.message}
          {...register('name')}
        />

        <Controller
          name="region"
          control={control}
          render={({ field }) => (
            <SelectInput
              label={t('leaderboard.selectRegion')}
              placeholder={t('settings.regionUnset')}
              value={field.value}
              onValueChange={field.onChange}
              isClearable
              sortCriteria={sortCriteria}
              options={regionOptions}
            />
          )}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t('settings.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={createPlayer.isPending}>
            {t('admin.claims.createPlayerButton')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default CreatePlayerModal;
