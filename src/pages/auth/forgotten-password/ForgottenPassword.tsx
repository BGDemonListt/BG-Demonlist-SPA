import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import Button from '../../../components/button/Button';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import { TextInput } from '../../../components/form-inputs';
import { DEFAULT_FORM_MODE, FEATURE_FLAGS } from '../../../constants';
import { useForgotPassword } from '../../../hooks/auth/useForgotPassword';
import { useResetPassword } from '../../../hooks/auth/useResetPassword';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RoutePage } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
} from '../../../validations';
import AuthCardLayout from '../components/AuthCardLayout';

export function ForgottenPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { emitToast } = useToastNotification();

  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);
  const forgotMutation = useForgotPassword();
  const resetMutation = useResetPassword();

  const forgotForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: DEFAULT_FORM_MODE,
    defaultValues: { email: '' },
  });

  const resetForm = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: DEFAULT_FORM_MODE,
    defaultValues: { newPassword: '', confirmPassword: '' },
  });

  const handleRequestReset = async (values: ForgotPasswordFormValues) => {
    try {
      await forgotMutation.mutateAsync(values.email);
      setEmailSentTo(values.email);
      emitToast(t('auth.forgot.emailSentToast'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const handleConfirmReset = async (values: ResetPasswordFormValues) => {
    if (!token) return;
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

  if (token) {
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
        <form
          onSubmit={resetForm.handleSubmit(handleConfirmReset)}
          className="flex flex-col gap-4"
          noValidate
        >
          <TextInput
            type="password"
            label={t('auth.fields.newPassword')}
            placeholder={t('auth.placeholders.password')}
            leftIcon={<Lock size={16} />}
            autoComplete="new-password"
            error={
              resetForm.formState.errors.newPassword?.message
                ? t(resetForm.formState.errors.newPassword.message)
                : undefined
            }
            {...resetForm.register('newPassword')}
          />

          <TextInput
            type="password"
            label={t('auth.fields.confirmPassword')}
            placeholder={t('auth.placeholders.confirmPassword')}
            leftIcon={<Lock size={16} />}
            autoComplete="new-password"
            error={
              resetForm.formState.errors.confirmPassword?.message
                ? t(resetForm.formState.errors.confirmPassword.message)
                : undefined
            }
            {...resetForm.register('confirmPassword')}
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

  if (emailSentTo) {
    return (
      <AuthCardLayout title={t('auth.forgot.title')}>
        <div className="flex flex-col items-center text-center gap-4 py-2">
          <div className="w-14 h-14 rounded-full bg-status-accepted-bg border border-status-accepted-border flex items-center justify-center text-status-accepted-text">
            <CheckCircle2 size={28} />
          </div>
          <p className="text-sm text-text-gray leading-6">
            {t('auth.forgot.emailSentDescription', { email: emailSentTo })}
          </p>

          {FEATURE_FLAGS.USE_MOCK_API && (
            <Link
              to={`${RoutePage.FORGOTTEN_PASSWORD}?token=mock-reset-token`}
              className="text-xs text-red hover:underline"
            >
              {t('auth.forgot.mockPreviewLink')}
            </Link>
          )}

          <Link
            to={RoutePage.LOGIN}
            className={getButtonClasses('outline', 'md', 'w-full mt-1')}
          >
            {t('auth.forgot.backToLogin')}
          </Link>
        </div>
      </AuthCardLayout>
    );
  }

  return (
    <AuthCardLayout
      title={t('auth.forgot.title')}
      subtitle={t('auth.forgot.subtitle')}
      footer={
        <Link
          to={RoutePage.LOGIN}
          className="text-red hover:underline font-semibold"
        >
          {t('auth.forgot.backToLogin')}
        </Link>
      }
    >
      <form
        onSubmit={forgotForm.handleSubmit(handleRequestReset)}
        className="flex flex-col gap-4"
        noValidate
      >
        <TextInput
          type="email"
          label={t('auth.fields.email')}
          placeholder={t('auth.placeholders.email')}
          leftIcon={<Mail size={16} />}
          autoComplete="email"
          error={
            forgotForm.formState.errors.email?.message
              ? t(forgotForm.formState.errors.email.message)
              : undefined
          }
          {...forgotForm.register('email')}
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-2"
          isLoading={forgotMutation.isPending}
        >
          {t('auth.forgot.submit')}
        </Button>
      </form>
    </AuthCardLayout>
  );
}

export default ForgottenPassword;
