import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import Button from '../../../components/button/Button';
import { TextInput } from '../../../components/form-inputs';
import { useChangePassword } from '../../../hooks/auth/useChangePassword';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RoutePage } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import { createChangePasswordSchema, type ChangePasswordFormValues } from '../../../validations';

export default function ChangePasswordModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { emitToast } = useToastNotification();
  const changePassword = useChangePassword();
  const { register, handleSubmit, formState: { errors } } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(createChangePasswordSchema(t)),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const submit = async ({ currentPassword, newPassword }: ChangePasswordFormValues) => {
    try {
      await changePassword.mutateAsync({ currentPassword, newPassword });
      emitToast(t('settings.passwordChanged'), 'success');
      navigate(RoutePage.LOGIN, { replace: true });
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="flex flex-col gap-5">
      <p className="text-sm text-text-gray">{t('settings.modals.passwordDescription')}</p>
      <TextInput type="password" autoComplete="current-password" label={t('settings.modals.currentPassword')}
        error={errors.currentPassword?.message} {...register('currentPassword')} />
      <TextInput type="password" autoComplete="new-password" label={t('auth.fields.newPassword')}
        error={errors.newPassword?.message} {...register('newPassword')} />
      <TextInput type="password" autoComplete="new-password" label={t('auth.fields.confirmPassword')}
        error={errors.confirmPassword?.message} {...register('confirmPassword')} />
      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>{t('settings.cancel')}</Button>
        <Button type="submit" size="sm" isLoading={changePassword.isPending}>{t('settings.passwordAction')}</Button>
      </div>
    </form>
  );
}
