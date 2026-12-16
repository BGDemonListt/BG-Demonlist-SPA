import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import { Checkbox, SelectInput, TextArea, TextInput } from '../../../../components/form-inputs';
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

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminEventFormValues>({
    resolver: zodResolver(createAdminEventSchema(t)),
    defaultValues: {
      titleBg: editingEvent?.titleBg ?? '',
      titleEn: editingEvent?.titleEn ?? '',
      descriptionBg: editingEvent?.descriptionBg ?? '',
      descriptionEn: editingEvent?.descriptionEn ?? '',
      demonId: editingEvent?.demonId ?? '',
      badgeId: editingEvent?.badgeId ?? '',
      startedAt: toDateTimeLocal(editingEvent?.startedAt, 0),
      endsAt: toDateTimeLocal(editingEvent?.endsAt, 30),
      active: editingEvent?.active ?? true,
    },
  });

  const onSubmit = async (values: AdminEventFormValues) => {
    const payload = {
      titleBg: values.titleBg,
      titleEn: values.titleEn,
      descriptionBg: values.descriptionBg || null,
      descriptionEn: values.descriptionEn || null,
      demonId: values.demonId || null,
      badgeId: values.badgeId || null,
      startedAt: toBackendLocalDateTime(values.startedAt),
      endsAt: toBackendLocalDateTime(values.endsAt),
      active: values.active,
    };
    try {
      if (editingEvent) {
        await updateEvent.mutateAsync({ id: editingEvent.id, data: payload });
        emitToast(t('admin.events.updatedToast'), 'success');
      } else {
        await createEvent.mutateAsync(payload);
        emitToast(t('admin.events.createdToast'), 'success');
      }
      onClose();
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingEvent ? t('admin.events.editTitle') : t('admin.events.createTitle')}
      size="xl"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextInput label={t('admin.events.titleBgLabel')} error={errors.titleBg?.message} {...register('titleBg')} />
          <TextInput label={t('admin.events.titleEnLabel')} error={errors.titleEn?.message} {...register('titleEn')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextArea rows={3} label={t('admin.events.descriptionBgLabel')} error={errors.descriptionBg?.message} {...register('descriptionBg')} />
          <TextArea rows={3} label={t('admin.events.descriptionEnLabel')} error={errors.descriptionEn?.message} {...register('descriptionEn')} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <SelectInput
            label={t('admin.events.demonLabel')}
            placeholder={t('admin.events.noneOption')}
            options={demons.map((d) => ({ value: d.id, label: `#${d.position} ${d.name}` }))}
            {...register('demonId')}
          />
          <SelectInput
            label={t('admin.events.badgeLabel')}
            placeholder={t('admin.events.noneOption')}
            options={badges.map((b) => ({ value: b.id, label: `${b.name} (${b.code})` }))}
            {...register('badgeId')}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextInput type="datetime-local" label={t('admin.events.startedAtLabel')} error={errors.startedAt?.message} {...register('startedAt')} />
          <TextInput type="datetime-local" label={t('admin.events.endsAtLabel')} error={errors.endsAt?.message} {...register('endsAt')} />
        </div>
        <Checkbox id="eventActive" label={t('admin.events.activeLabel')} {...register('active')} />
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>{t('settings.cancel')}</Button>
          <Button type="submit" variant="primary" size="sm" isLoading={createEvent.isPending || updateEvent.isPending}>
            {t('settings.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default EventFormModal;
