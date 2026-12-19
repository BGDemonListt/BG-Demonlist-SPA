import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import {
  Checkbox,
  createAlphaSortCriteria,
  createRankedSortCriteria,
  SelectInput,
  TextArea,
  TextInput,
} from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import { useCreateEvent } from '../../../../hooks/events/useCreateEvent';
import { useUpdateEvent } from '../../../../hooks/events/useUpdateEvent';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import type { IBadge, ICommunityEvent, IDemonOption } from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';
import { createAdminEventSchema, type AdminEventFormValues } from '../../../../validations';

interface EventFormModalProps {
  isOpen: boolean;
  editingEvent: ICommunityEvent | null;
  demons: IDemonOption[];
  badges: IBadge[];
  onClose: () => void;
}

function toDateTimeLocal(iso?: string | null, fallbackOffsetDays = 0): string {
  const date = iso ? new Date(iso) : new Date(Date.now() + fallbackOffsetDays * 86400000);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toBackendLocalDateTime(localValue: string): string {
  return localValue.length === 16 ? `${localValue}:00` : localValue;
}

export function EventFormModal({
  isOpen,
  editingEvent,
  demons,
  badges,
  onClose,
}: EventFormModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();

  const { register, control, handleSubmit, formState: { errors } } = useForm<AdminEventFormValues>({
    resolver: zodResolver(createAdminEventSchema(t)),
    defaultValues: {
      titleBg: editingEvent?.titleBg ?? '',
      titleEn: editingEvent?.titleEn ?? '',
      descriptionBg: editingEvent?.descriptionBg ?? '',
      descriptionEn: editingEvent?.descriptionEn ?? '',
      demonId: editingEvent?.demonId ?? '',
      badgeId: editingEvent?.badgeId ?? '',
      bannerImage: editingEvent?.bannerImage ?? '',
      badgeImage: editingEvent?.badgeImage ?? '',
      startedAt: toDateTimeLocal(editingEvent?.startedAt, 0),
      endsAt: editingEvent ? (editingEvent.endsAt ? toDateTimeLocal(editingEvent.endsAt) : '') : toDateTimeLocal(null, 30),
      ongoing: Boolean(editingEvent && !editingEvent.endsAt),
      active: editingEvent?.active ?? true,
    },
  });

  const isOngoing = useWatch({ control, name: 'ongoing' });
  const demonSort = useMemo(
    () => createRankedSortCriteria<IDemonOption>(t, (m) => m?.position, (o) => o.meta?.name ?? o.label),
    [t],
  );
  const badgeSort = useMemo(() => createAlphaSortCriteria(t), [t]);

  const onSubmit = async (values: AdminEventFormValues) => {
    const payload = {
      titleBg: values.titleBg,
      titleEn: values.titleEn,
      descriptionBg: values.descriptionBg || null,
      descriptionEn: values.descriptionEn || null,
      demonId: values.demonId || null,
      badgeId: values.badgeId || null,
      bannerImage: values.bannerImage || null,
      badgeImage: values.badgeImage || null,
      startedAt: toBackendLocalDateTime(values.startedAt),
      endsAt: values.ongoing || !values.endsAt ? null : toBackendLocalDateTime(values.endsAt),
      active: values.active,
    };
    try {
      if (editingEvent) {
        await updateEvent.mutateAsync({ id: editingEvent.id, data: payload });
      } else {
        await createEvent.mutateAsync(payload);
      }
      onClose();
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editingEvent ? t('admin.events.editTitle') : t('admin.events.createTitle')} size="xl">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextInput label={t('admin.events.titleBgLabel')} error={errors.titleBg?.message} {...register('titleBg')} />
          <TextInput label={t('admin.events.titleEnLabel')} error={errors.titleEn?.message} {...register('titleEn')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextArea rows={2} label={t('admin.events.descriptionBgLabel')} error={errors.descriptionBg?.message} {...register('descriptionBg')} />
          <TextArea rows={2} label={t('admin.events.descriptionEnLabel')} error={errors.descriptionEn?.message} {...register('descriptionEn')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Controller
            name="demonId"
            control={control}
            render={({ field }) => (
              <SelectInput<IDemonOption>
                label={t('admin.events.demonLabel')}
                placeholder={t('admin.events.noneOption')}
                value={field.value}
                onValueChange={field.onChange}
                isClearable
                sortCriteria={demonSort}
                options={demons.map((d) => ({ value: d.id, label: `#${d.position} ${d.name}`, searchText: `${d.name} ${d.levelId} #${d.position}`, meta: d }))}
              />
            )}
          />
          <Controller
            name="badgeId"
            control={control}
            render={({ field }) => (
              <SelectInput
                label={t('admin.events.badgeLabel')}
                placeholder={t('admin.events.noneOption')}
                value={field.value}
                onValueChange={field.onChange}
                isClearable
                sortCriteria={badgeSort}
                options={badges.map((b) => ({ value: b.id, label: `${b.name} (${b.code})`, searchText: `${b.name} ${b.code}` }))}
              />
            )}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextInput label={t('admin.events.bannerImageLabel')} placeholder="/events/event-lucid.png" error={errors.bannerImage?.message} {...register('bannerImage')} />
          <TextInput label={t('admin.events.badgeImageLabel')} placeholder="/events/badge-extended.png" error={errors.badgeImage?.message} {...register('badgeImage')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextInput type="datetime-local" label={t('admin.events.startedAtLabel')} error={errors.startedAt?.message} {...register('startedAt')} />
          <TextInput type="datetime-local" label={t('admin.events.endsAtLabel')} disabled={isOngoing} error={errors.endsAt?.message} {...register('endsAt')} />
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Checkbox id="eventOngoing" label={t('admin.events.ongoingLabel')} {...register('ongoing')} />
          <Checkbox id="eventActive" label={t('admin.events.activeLabel')} {...register('active')} />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>{t('settings.cancel')}</Button>
          <Button type="submit" variant="primary" size="sm" isLoading={createEvent.isPending || updateEvent.isPending}>{t('settings.save')}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default EventFormModal;
