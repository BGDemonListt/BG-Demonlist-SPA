import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import Spinner from '../../../components/spinner/Spinner';
import { useAuthenticateGoogle } from '../../../hooks/auth/useAuthenticateGoogle';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RoutePage } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AuthCardLayout from '../components/AuthCardLayout';

export function ProcessOAuth2() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { emitToast } = useToastNotification();
  const { mutateAsync } = useAuthenticateGoogle();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const code = searchParams.get('code');
    if (!code) {
      emitToast(t('auth.oauth.missingCode'), 'error');
      navigate(RoutePage.LOGIN, { replace: true });
      return;
    }

    mutateAsync(code)
      .then(() => {
        emitToast(t('auth.login.success'), 'success');
        navigate(RoutePage.HOME, { replace: true });
      })
      .catch((error) => {
        if (!wasErrorToasted(error)) {
          emitToast(extractApiErrorMessage(error), 'error');
        }
        navigate(RoutePage.LOGIN, { replace: true });
      });
  }, [emitToast, mutateAsync, navigate, searchParams, t]);

  return (
    <AuthCardLayout title={t('auth.oauth.googleTitle')}>
      <div className="flex flex-col items-center justify-center gap-4 py-8">
        <Spinner size="lg" />
        <p className="text-sm text-text-gray">{t('auth.oauth.processing')}</p>
      </div>
    </AuthCardLayout>
  );
}

export default ProcessOAuth2;
