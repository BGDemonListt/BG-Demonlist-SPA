import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import { useGoogleAuthUrl } from '../../../hooks/auth/useGoogleAuthUrl';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { extractApiErrorMessage } from '../../../utils';

interface GoogleOAuthButtonProps {
  label?: string;
}

export function GoogleOAuthButton({ label }: GoogleOAuthButtonProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const googleAuthUrl = useGoogleAuthUrl();

  const handleGoogleSignIn = async () => {
    try {
      const url = await googleAuthUrl.mutateAsync();
      window.location.assign(url);
    } catch (error) {
      emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <Button
      variant="surface"
      className="w-full"
      isLoading={googleAuthUrl.isPending}
      onClick={handleGoogleSignIn}
      leftIcon={
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.3 12 2.3 6.6 2.3 2.3 6.6 2.3 12S6.6 21.7 12 21.7c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.2H12z"
          />
          <path
            fill="#34A853"
            d="M3.4 7.4l3.2 2.3C7.5 7.6 9.6 6 12 6c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3.2 14.7 2.3 12 2.3 8.1 2.3 4.8 4.5 3.4 7.4z"
          />
          <path
            fill="#FBBC05"
            d="M12 21.7c3.9 0 7.1-1.3 9.5-3.5l-3-2.5c-.9.6-2.2 1.1-4.1 1.1-3.1 0-5.8-2.1-6.7-5l-3.2 2.5c1.5 3.9 5.3 7.4 7.5 7.4z"
          />
          <path
            fill="#4285F4"
            d="M21.5 13.2H12v-3.1h9.4c.1.5.2 1.1.2 1.9 0 .4 0 .8-.1 1.2z"
          />
        </svg>
      }
    >
      {label || t('auth.continueWithGoogle')}
    </Button>
  );
}

export default GoogleOAuthButton;
