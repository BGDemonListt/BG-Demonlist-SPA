import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import { TextInput } from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import { useCreateSkillsetTag } from '../../../../hooks/demons/useCreateSkillsetTag';
import { useUpdateSkillsetTag } from '../../../../hooks/demons/useUpdateSkillsetTag';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import type { ISkillsetTag } from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';
import {
  createSkillsetTagSchema,
  type SkillsetTagFormValues,
} from '../../../../validations';

interface TagFormModalProps {
  isOpen: boolean;
  editingTag: ISkillsetTag | null;
  onClose: () => void;
}

export function TagFormModal({
  isOpen,
  editingTag,
  onClose,
}: TagFormModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const createTag = useCreateSkillsetTag();
  const updateTag = useUpdateSkillsetTag();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SkillsetTagFormValues>({
    resolver: zodResolver(createSkillsetTagSchema(t)),
    defaultValues: { name: editingTag?.name ?? '' },
  });

  const onSubmit = async (values: SkillsetTagFormValues) => {
    try {
      if (editingTag) {
        await updateTag.mutateAsync({ id: editingTag.id, name: values.name });
        emitToast(t('admin.tags.updatedToast'), 'success');
      } else {
        await createTag.mutateAsync(values.name);
        emitToast(t('admin.tags.createdToast'), 'success');
      }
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
      title={editingTag ? t('admin.tags.editTitle') : t('admin.tags.createTitle')}
      size="sm"
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
        <TextInput
          label={t('admin.tags.nameLabel')}
          placeholder="e.g. Wave"
          error={errors.name?.message}
          {...register('name')}
        />
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            {t('settings.cancel')}
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={createTag.isPending || updateTag.isPending}
          >
            {t('settings.save')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default TagFormModal;
