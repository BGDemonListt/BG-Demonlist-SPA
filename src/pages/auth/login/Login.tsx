import { zodResolver } from '@hookform/resolvers/zod';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useSearchParams } from 'react-router';
import Button from '../../../components/button/Button';
import { TextInput } from '../../../components/form-inputs';
import { DEFAULT_FORM_MODE, FEATURE_FLAGS } from '../../../constants';
import { useLogin } from '../../../hooks/auth/useLogin';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RoutePage } from '../../../types';
import {
  extractApiErrorMessage,
  getSafeRedirectPath,
  wasErrorToasted,
} from '../../../utils';
import { loginSchema, type LoginFormValues } from '../../../validations';
import AuthCardLayout from '../components/AuthCardLayout';
import GoogleOAuthButton from '../components/GoogleOAuthButton';

const MOCK_DEMO_ACCOUNTS = [
  { label: 'Admin (iceblivionx)', email: 'admin@bgdl.bg' },
  { label: 'Player (Kir1lkata)', email: 'kiril@bgdl.bg' },
  { label: 'New User (BGDasher)', email: 'dasher@bgdl.bg' },
];

export function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { emitToast } = useToastNotification();
  const loginMutation = useLogin();

  const redirectTo = getSafeRedirectPath(
    searchParams.get('redirect'),
    RoutePage.HOME,
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: DEFAULT_FORM_MODE,
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await loginMutation.mutateAsync(values);
      emitToast(t('auth.login.success'), 'success');
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const handleQuickDemoLogin = async (email: string) => {
    try {
      await loginMutation.mutateAsync({ email, password: 'demo-password' });
      emitToast(t('auth.login.success'), 'success');
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <AuthCardLayout
      title={t('auth.login.title')}
      subtitle={t('auth.login.subtitle')}
      footer={
        <>
          {t('auth.login.noAccount')}{' '}
          <Link
            to={RoutePage.REGISTER}
            className="text-red hover:underline font-semibold"
          >
            {t('auth.login.registerLink')}
          </Link>
        </>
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

        <TextInput
          type="password"
          label={t('auth.fields.password')}
          placeholder={t('auth.placeholders.password')}
          leftIcon={<Lock size={16} />}
          autoComplete="current-password"
          error={
            errors.password?.message ? t(errors.password.message) : undefined
          }
          {...register('password')}
        />

        <div className="flex justify-end">
          <Link
            to={RoutePage.FORGOTTEN_PASSWORD}
            className="text-xs text-text-gray hover:text-red transition-colors"
          >
            {t('auth.login.forgotPassword')}
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-1"
          isLoading={loginMutation.isPending}
        >
          {t('auth.login.submit')}
        </Button>
      </form>

      <div className="relative flex items-center justify-center">
        <div className="w-full border-t border-box-outline" />
        <span className="px-3 text-xs uppercase text-text-gray bg-box absolute">
          {t('auth.or')}
        </span>
      </div>

      <GoogleOAuthButton />

      {FEATURE_FLAGS.USE_MOCK_API && (
        <div className="rounded-xl bg-content-box border border-box-outline p-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-red uppercase tracking-wider">
            <Sparkles size={14} />
            <span>{t('auth.mockDemoTitle')}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {MOCK_DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                disabled={loginMutation.isPending}
                onClick={() => handleQuickDemoLogin(account.email)}
                className="px-3 py-1.5 rounded-lg bg-box border border-box-outline hover:border-red text-xs text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                {account.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthCardLayout>
  );
}

export default Login;
