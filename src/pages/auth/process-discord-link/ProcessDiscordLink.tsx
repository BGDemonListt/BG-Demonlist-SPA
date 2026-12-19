import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { useLinkDiscord } from '../../../hooks/auth/useLinkDiscord';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RoutePage } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import { AuthCallbackSkeleton } from '../../PageSkeletons';
import AuthCardLayout from '../components/AuthCardLayout';

export function ProcessDiscordLink() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { emitToast } = useToastNotification();
  const { mutateAsync } = useLinkDiscord();
  const handledRef = useRef(false);

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const code = searchParams.get('code');
    const state = searchParams.get('state');

    if (!code || !state) {
      emitToast(t('auth.oauth.discordMissingParams'), 'error');
      navigate(RoutePage.PROFILE_SETTINGS, { replace: true });
      return;
    }

    mutateAsync({ code, state })
      .then(() => {
        navigate(RoutePage.PROFILE_SETTINGS, { replace: true });
      })
      .catch((error) => {
        if (!wasErrorToasted(error)) {
          emitToast(extractApiErrorMessage(error), 'error');
        }
        navigate(RoutePage.PROFILE_SETTINGS, { replace: true });
      });
  }, [emitToast, mutateAsync, navigate, searchParams, t]);

  return (
    <AuthCardLayout title={t('auth.oauth.discordTitle')}>
      <AuthCallbackSkeleton label={t('auth.oauth.discordProcessing')} />
    </AuthCardLayout>
  );
}

export default ProcessDiscordLink;
