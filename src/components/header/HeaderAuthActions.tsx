import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { RoutePage } from '../../types';
import { getButtonClasses } from '../button/buttonStyles';

interface HeaderAuthActionsProps {
  isAuthenticated: boolean;
  onActionClick: () => void;
}

export function HeaderAuthActions({
  isAuthenticated,
  onActionClick,
}: HeaderAuthActionsProps) {
  const { t } = useTranslation();

  if (isAuthenticated) {
    return (
      <Link
        to={RoutePage.SUBMIT_RECORD}
        onClick={onActionClick}
        className={getButtonClasses('primary')}
      >
        {t('nav.submitRecord')}
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        to={RoutePage.REGISTER}
        onClick={onActionClick}
        className={getButtonClasses('primary')}
      >
        {t('nav.register')}
      </Link>
      <Link
        to={RoutePage.LOGIN}
        onClick={onActionClick}
        className={getButtonClasses('outline')}
      >
        {t('nav.login')}
      </Link>
    </div>
  );
}

export default HeaderAuthActions;
