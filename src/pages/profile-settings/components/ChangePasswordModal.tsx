import { KeyRound, Mail } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../components/button/Button';
import { FEATURE_FLAGS } from '../../../constants';
import { useForgotPassword } from '../../../hooks/auth/useForgotPassword';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RoutePage, type IPublicUser } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';

interface ChangePasswordModalProps {
  user: IPublicUser;
  onClose: () => void;
}

export function ChangePasswordModal({
  user,
  onClose,
}: ChangePasswordModalProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const forgotPassword = useForgotPassword();
  const [sent, setSent] = useState(false);

  const handleSendReset = async () => {
    try {
      await forgotPassword.mutateAsync(user.email);
      setSent(true);
      emitToast(t('auth.forgot.emailSentToast'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start gap-3.5 rounded-xl bg-content-box border border-box-outline p-4">
        <div className="w-10 h-10 rounded-lg bg-box-red border border-box-red-outline flex items-center justify-center shrink-0">
          {sent ? (
            <Mail size={18} className="text-red" />
          ) : (
            <KeyRound size={18} className="text-red" />
          )}
        </div>
        <div className="text-sm text-text-gray leading-relaxed">
          <p>
            {sent
              ? t('auth.forgot.emailSentDescription', { email: user.email })
              : t('settings.modals.passwordDescription', { email: user.email })}
          </p>
        </div>
      </div>

      {sent && FEATURE_FLAGS.USE_MOCK_API && (
        <Link
          to={`${RoutePage.FORGOTTEN_PASSWORD}?token=mock-reset-token`}
          onClick={onClose}
          className="text-xs font-medium text-red hover:underline text-center"
        >
          {t('auth.forgot.mockPreviewLink')}
        </Link>
      )}

      <div className="flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>
          {sent ? t('settings.close') : t('settings.cancel')}
        </Button>
        {!sent && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            isLoading={forgotPassword.isPending}
            onClick={handleSendReset}
          >
            {t('settings.modals.sendResetLink')}
          </Button>
        )}
      </div>
    </div>
  );
}

export default ChangePasswordModal;
