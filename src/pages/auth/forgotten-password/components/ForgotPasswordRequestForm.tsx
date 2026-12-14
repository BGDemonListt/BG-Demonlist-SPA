import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../../components/button/Button';
import { getButtonClasses } from '../../../../components/button/buttonStyles';
import { TextInput } from '../../../../components/form-inputs';
import { DEFAULT_FORM_MODE, FEATURE_FLAGS } from '../../../../constants';
import { useForgotPassword } from '../../../../hooks/auth/useForgotPassword';
import { useToastNotification } from '../../../../hooks/useToastNotification';
import { RoutePage } from '../../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../../utils';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '../../../../validations';
import AuthCardLayout from '../../components/AuthCardLayout';

export function ForgotPasswordRequestForm() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const forgotMutation = useForgotPassword();
  const [emailSentTo, setEmailSentTo] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: DEFAULT_FORM_MODE,
    defaultValues: { email: '' },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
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
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <TextInput
          type="email"
          label={t('auth.fields.email')}
          placeholder={t('auth.placeholders.email')}
          leftIcon={<Mail size={16} />}
          autoComplete="email"
          error={errors.email?.message ? t(errors.email.message) : undefined}
          {...register('email')}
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

export default ForgotPasswordRequestForm;
