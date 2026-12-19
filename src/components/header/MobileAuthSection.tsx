import { LogOut, Settings, User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  buildPlayerProfileRoute,
  RoutePage,
  type IPublicUser,
} from '../../types';
import Button from '../button/Button';
import { getButtonClasses } from '../button/buttonStyles';
import { magneticPointer } from '../button/magneticPointer';

interface MobileAuthSectionProps {
  user: IPublicUser | null;
  isAuthenticated: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export function MobileAuthSection({
  user,
  isAuthenticated,
  onClose,
  onLogout,
}: MobileAuthSectionProps) {
  const { t } = useTranslation();

  if (!isAuthenticated || !user) {
    return (
      <div className="border-t border-box-outline pt-3 grid grid-cols-2 gap-2.5">
        <Link
          to={RoutePage.REGISTER}
          onClick={onClose}
          className={getButtonClasses('primary', 'md', 'w-full px-4 bgdl-magnetic')}
          {...magneticPointer}
        >
          {t('nav.register')}
        </Link>
        <Link
          to={RoutePage.LOGIN}
          onClick={onClose}
          className={getButtonClasses('outline', 'md', 'w-full px-4 bgdl-magnetic')}
          {...magneticPointer}
        >
          {t('nav.login')}
        </Link>
      </div>
    );
  }

  return (
    <div className="border-t border-box-outline pt-3 flex flex-col gap-2.5">
      {user.playerId ? (
        <Link
          to={buildPlayerProfileRoute(user.playerId)}
          onClick={onClose}
          className="px-3 py-2.5 rounded-lg text-sm font-semibold text-white hover:bg-highlight-box flex items-center gap-2"
        >
          <UserIcon size={15} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{user.name}</span>
        </Link>
      ) : (
        <div className="px-3 text-xs text-text-gray font-semibold">
          {user.name}
        </div>
      )}
      <Link
        to={RoutePage.PROFILE_SETTINGS}
        onClick={onClose}
        className="px-3 py-2 rounded-lg text-sm font-semibold text-white hover:bg-highlight-box flex items-center gap-2"
      >
        <Settings size={15} />
        <span>{t('nav.settings')}</span>
      </Link>
      <Link
        to={RoutePage.SUBMIT_RECORD}
        onClick={onClose}
        className={getButtonClasses('primary', 'md', 'w-full bgdl-magnetic')}
        {...magneticPointer}
      >
        {t('nav.submitRecord')}
      </Link>
      <Button
        variant="outline"
        className="w-full"
        onClick={onLogout}
        leftIcon={<LogOut size={15} />}
      >
        {t('nav.logout')}
      </Button>
    </div>
  );
}

export default MobileAuthSection;
