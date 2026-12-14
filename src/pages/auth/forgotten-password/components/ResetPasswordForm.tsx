import { zodResolver } from '@hookform/resolvers/zod';
import { Lock } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import Button from '../../../../components/button/Button';
import { TextInput } from '../../../../components/form-inputs';
import { DEFAULT_FORM_MODE } from '../../../../constants';
import { useResetPassword } from '../../../../hooks/auth/useResetPassword';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import { RoutePage } from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '../../../../validations';
import AuthCardLayout from '../../components/AuthCardLayout';

interface ResetPasswordFormProps {
  token: string;
}

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { emitToast } = useToastNotification();
  const resetMutation = useResetPassword();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: DEFAULT_FORM_MODE,
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    try {
      await resetMutation.mutateAsync({
        token,
        newPassword: values.newPassword,
      });
      emitToast(t('auth.forgot.resetSuccessToast'), 'success');
      navigate(RoutePage.LOGIN, { replace: true });
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <AuthCardLayout
      title={t('auth.forgot.resetTitle')}
      subtitle={t('auth.forgot.resetSubtitle')}
      footer={
        <Link
          to={RoutePage.LOGIN}
          className="text-red hover:underline font-semibold"
        >
          {t('auth.forgot.backToLogin')}
        </Link>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <TextInput
          type="password"
          label={t('auth.fields.newPassword')}
          placeholder={t('auth.placeholders.password')}
          leftIcon={<Lock size={16} />}
          autoComplete="new-password"
          error={
            errors.newPassword?.message ? t(errors.newPassword.message) : undefined
          }
          {...register('newPassword')}
        />

        <TextInput
          type="password"
          label={t('auth.fields.confirmPassword')}
          placeholder={t('auth.placeholders.confirmPassword')}
          leftIcon={<Lock size={16} />}
          autoComplete="new-password"
          error={
            errors.confirmPassword?.message
              ? t(errors.confirmPassword.message)
              : undefined
          }
          {...register('confirmPassword')}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-2"
          isLoading={resetMutation.isPending}
        >
          {t('auth.forgot.resetSubmit')}
        </Button>
      </form>
    </AuthCardLayout>
  );
}

export default ResetPasswordForm;
