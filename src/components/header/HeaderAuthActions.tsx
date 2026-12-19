import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { RoutePage } from '../../types';
import { getButtonClasses } from '../button/buttonStyles';
import { magneticPointer } from '../button/magneticPointer';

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
        className={getButtonClasses('primary', 'md', 'bgdl-magnetic')}
        {...magneticPointer}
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
        className={getButtonClasses('primary', 'md', 'bgdl-magnetic')}
        {...magneticPointer}
      >
        {t('nav.register')}
      </Link>
      <Link
        to={RoutePage.LOGIN}
        onClick={onActionClick}
        className={getButtonClasses('outline', 'md', 'bgdl-magnetic')}
        {...magneticPointer}
      >
        {t('nav.login')}
      </Link>
    </div>
  );
}

export default HeaderAuthActions;
