import { CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../../components/button/buttonStyles';
import { RoutePage } from '../../../../types';
import AuthCardLayout from '../../components/AuthCardLayout';

interface RegisterConfirmationViewProps {
  email: string;
}

export function RegisterConfirmationView({
  email,
}: RegisterConfirmationViewProps) {
  const { t } = useTranslation();

  return (
    <AuthCardLayout title={t('auth.register.confirmTitle')}>
      <div className="flex flex-col items-center text-center gap-4 py-2">
        <div className="w-14 h-14 rounded-full bg-status-accepted-bg border border-status-accepted-border flex items-center justify-center text-status-accepted-text">
          <CheckCircle2 size={28} />
        </div>
        <p className="text-sm text-text-gray leading-6">
          {t('auth.register.confirmDescription', { email })}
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

export default RegisterConfirmationView;
