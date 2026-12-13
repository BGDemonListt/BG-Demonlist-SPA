import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Lock, Mail, User } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../components/button/Button';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import { TextInput } from '../../../components/form-inputs';
import { DEFAULT_FORM_MODE } from '../../../constants';
import { useRegister } from '../../../hooks/auth/useRegister';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RoutePage } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import { registerSchema, type RegisterFormValues } from '../../../validations';
import AuthCardLayout from '../components/AuthCardLayout';
import GoogleOAuthButton from '../components/GoogleOAuthButton';

export function Register() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const registerMutation = useRegister();
  const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: DEFAULT_FORM_MODE,
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerMutation.mutateAsync({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      setRegisteredEmail(values.email);
      emitToast(t('auth.register.successToast'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  if (registeredEmail) {
    return (
      <AuthCardLayout title={t('auth.register.confirmTitle')}>
        <div className="flex flex-col items-center text-center gap-4 py-2">
          <div className="w-14 h-14 rounded-full bg-status-accepted-bg border border-status-accepted-border flex items-center justify-center text-status-accepted-text">
            <CheckCircle2 size={28} />
          </div>
          <p className="text-sm text-text-gray leading-6">
            {t('auth.register.confirmDescription', { email: registeredEmail })}
          </p>
          <Link
            to={RoutePage.LOGIN}
            className={getButtonClasses('primary', 'md', 'w-full mt-2')}
          >
            {t('auth.register.goToLogin')}
          </Link>
        </div>
      </AuthCardLayout>
    );
  }

  return (
    <AuthCardLayout
      title={t('auth.register.title')}
      subtitle={t('auth.register.subtitle')}
      footer={
        <>
          {t('auth.register.hasAccount')}{' '}
          <Link
            to={RoutePage.LOGIN}
            className="text-red hover:underline font-semibold"
          >
            {t('auth.register.loginLink')}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <TextInput
          type="text"
          label={t('auth.fields.username')}
          placeholder={t('auth.placeholders.username')}
          leftIcon={<User size={16} />}
          autoComplete="username"
          error={errors.name?.message ? t(errors.name.message) : undefined}
          {...register('name')}
        />

        <TextInput
          type="email"
          label={t('auth.fields.email')}
          placeholder={t('auth.placeholders.email')}
          leftIcon={<Mail size={16} />}
          autoComplete="email"
          error={errors.email?.message ? t(errors.email.message) : undefined}
          {...register('email')}
        />

        <TextInput
          type="password"
          label={t('auth.fields.password')}
          placeholder={t('auth.placeholders.password')}
          leftIcon={<Lock size={16} />}
          autoComplete="new-password"
          error={
            errors.password?.message ? t(errors.password.message) : undefined
          }
          {...register('password')}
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
          isLoading={registerMutation.isPending}
        >
          {t('auth.register.submit')}
        </Button>
      </form>

      <div className="relative flex items-center justify-center">
        <div className="w-full border-t border-box-outline" />
        <span className="px-3 text-xs uppercase text-text-gray bg-box absolute">
          {t('auth.or')}
        </span>
      </div>

      <GoogleOAuthButton />
    </AuthCardLayout>
  );
}

export default Register;
