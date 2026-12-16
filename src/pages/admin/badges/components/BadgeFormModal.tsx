import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import BadgeIcon from '../../../../components/badge-icon/BadgeIcon';
import Button from '../../../../components/button/Button';
import { TextArea, TextInput } from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import { useCreateBadge } from '../../../../hooks/badges/useCreateBadge';
import { useUpdateBadge } from '../../../../hooks/badges/useUpdateBadge';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import { BadgeRule, type IBadge } from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';
import { createAdminBadgeSchema, type AdminBadgeFormValues } from '../../../../validations';

interface BadgeFormModalProps {
  isOpen: boolean;
  editingBadge: IBadge | null;
  onClose: () => void;
}

export function BadgeFormModal({ isOpen, editingBadge, onClose }: BadgeFormModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const createBadge = useCreateBadge();
  const updateBadge = useUpdateBadge();
  const isAutomatic = Boolean(
    editingBadge?.rule && editingBadge.rule !== BadgeRule.MANUAL,
  );

  const {
    register,
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminBadgeFormValues>({
    resolver: zodResolver(createAdminBadgeSchema(t)),
    defaultValues: {
      code: editingBadge?.code ?? '',
      name: editingBadge?.name ?? '',
      description: editingBadge?.description ?? '',
      iconPath: editingBadge?.iconPath ?? '',
      color: editingBadge?.color ?? '',
    },
  });

  const [watchedName, watchedIconPath, watchedColor] = useWatch({
    control,
    name: ['name', 'iconPath', 'color'],
  });

  const previewBadge: IBadge = {
    id: editingBadge?.id ?? 'preview',
    code: editingBadge?.code ?? 'PREVIEW',
    name: watchedName || t('admin.badges.nameLabel'),
    description: null,
    iconPath: watchedIconPath || null,
    color: /^#[0-9a-fA-F]{6}$/.test(watchedColor) ? watchedColor : '#f9133e',
    icon: editingBadge?.icon,
  };

  const onSubmit = async (values: AdminBadgeFormValues) => {
    const payload = {
      code: values.code,
      name: values.name,
      description: values.description || null,
      iconPath: values.iconPath || null,
      color: values.color || null,
    };
    try {
      if (editingBadge) {
        await updateBadge.mutateAsync({ id: editingBadge.id, data: payload });
        emitToast(t('admin.badges.updatedToast'), 'success');
      } else {
        await createBadge.mutateAsync(payload);
        emitToast(t('admin.badges.createdToast'), 'success');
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
      title={editingBadge ? t('admin.badges.editTitle') : t('admin.badges.createTitle')}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <div className="flex items-center gap-3 rounded-xl bg-content-box border border-box-outline px-4 py-3">
          <BadgeIcon badge={previewBadge} size={24} />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{previewBadge.name}</p>
            <p className="text-xs text-text-gray">{t('admin.badges.previewHint')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <TextInput
            label={t('admin.badges.codeLabel')}
            placeholder="HARDEST_LEVEL"
            disabled={isAutomatic}
            error={errors.code?.message}
            {...register('code')}
          />
          <TextInput label={t('admin.badges.nameLabel')} placeholder="Hardest Level" error={errors.name?.message} {...register('name')} />
        </div>
        <TextArea rows={2} label={t('admin.badges.descriptionLabel')} error={errors.description?.message} {...register('description')} />
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-3.5 items-end">
          <TextInput label={t('admin.badges.iconPathLabel')} placeholder="/badges/icon.png" error={errors.iconPath?.message} {...register('iconPath')} />
          <div className="flex items-end gap-2">
            <TextInput label={t('admin.badges.colorLabel')} placeholder="#f9133e" error={errors.color?.message} {...register('color')} />
            <input
              type="color"
              aria-label={t('admin.badges.colorLabel')}
              value={/^#[0-9a-fA-F]{6}$/.test(watchedColor) ? watchedColor : '#f9133e'}
              onChange={(e) => setValue('color', e.target.value, { shouldValidate: true })}
              className="h-[44px] w-11 rounded-lg bg-content-box border border-box-outline cursor-pointer p-1 shrink-0"
            />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>{t('settings.cancel')}</Button>
          <Button type="submit" variant="primary" size="sm" isLoading={createBadge.isPending || updateBadge.isPending}>
            {t('settings.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default BadgeFormModal;
