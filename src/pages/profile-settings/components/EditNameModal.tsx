import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import { TextInput } from '../../../components/form-inputs';
import { useUpdateProfile } from '../../../hooks/users/useUpdateProfile';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IPublicUser } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import {
  createUpdateNameSchema,
  type UpdateNameFormValues,
} from '../../../validations';

interface EditNameModalProps {
  user: IPublicUser;
  onClose: () => void;
}

export function EditNameModal({ user, onClose }: EditNameModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const updateProfile = useUpdateProfile();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateNameFormValues>({
    resolver: zodResolver(createUpdateNameSchema(t)),
    defaultValues: { name: user.name },
  });

  const onSubmit = async (values: UpdateNameFormValues) => {
    try {
      await updateProfile.mutateAsync({
        userId: user.id,
        data: { name: values.name.trim() },
      });
      emitToast(t('settings.nameUpdated'), 'success');
      onClose();
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <TextInput
        label={t('settings.modals.newNameLabel')}
        placeholder={t('auth.placeholders.username')}
        error={errors.name?.message}
        {...register('name')}
      />
      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          {t('settings.cancel')}
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          isLoading={updateProfile.isPending}
        >
          {t('settings.save')}
        </Button>
      </div>
    </form>
  );
}

export default EditNameModal;
