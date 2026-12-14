import { LogOut, Settings, User as UserIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink } from 'react-router';
import {
  buildPlayerProfileRoute,
  RoutePage,
  type IPublicUser,
} from '../../types';
import { cn } from '../../utils';
import Button from '../button/Button';
import { getButtonClasses } from '../button/buttonStyles';

interface MobileNavDrawerProps {
  user: IPublicUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export function MobileNavDrawer({
  user,
  isAuthenticated,
  isAdmin,
  onClose,
  onLogout,
}: MobileNavDrawerProps) {
  const { t } = useTranslation();

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors',
      isActive ? 'bg-box-red text-red' : 'text-white hover:bg-highlight-box',
    );

  const mobileSubNavClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'pl-6 pr-3 py-2 rounded-lg text-sm font-semibold transition-colors',
      isActive ? 'bg-box-red text-red' : 'text-white hover:bg-highlight-box',
    );

  return (
    <div className="lg:hidden mt-2 rounded-xl bg-box border-2 border-box-outline p-4 flex flex-col gap-3 shadow-2xl">
      <div className="flex flex-col gap-1">
        <NavLink
          to={RoutePage.DEMON_LIST}
          onClick={onClose}
          className={mobileNavClass}
        >
          {t('nav.demonList')}
        </NavLink>

        <NavLink
          to={RoutePage.LEADERBOARD}
          onClick={onClose}
          className={mobileNavClass}
        >
          {t('nav.leaderboard')}
        </NavLink>

        <NavLink
          to={RoutePage.CALCULATOR}
          onClick={onClose}
          className={mobileNavClass}
        >
          {t('nav.calculator')}
        </NavLink>

        <div className="px-3 pt-2 pb-1 text-xs font-semibold uppercase tracking-wider text-text-gray">
          {t('nav.challenges')}
        </div>
        <NavLink
          to={RoutePage.EVENTS}
          onClick={onClose}
          className={mobileSubNavClass}
        >
          {t('nav.events')}
        </NavLink>
        <NavLink
          to={RoutePage.ROULETTE}
          onClick={onClose}
          className={mobileSubNavClass}
        >
          {t('nav.roulette')}
        </NavLink>

        <NavLink
          to={RoutePage.RULES}
          onClick={onClose}
          className={mobileNavClass}
        >
          {t('nav.rules')}
        </NavLink>

        {isAdmin && (
          <NavLink
            to={RoutePage.ADMIN}
            onClick={onClose}
            className={mobileNavClass}
          >
            {t('nav.adminPanel')}
          </NavLink>
        )}
      </div>

      <div className="border-t border-box-outline pt-3 flex flex-col gap-2.5">
        {isAuthenticated && user ? (
          <>
            <div className="px-3 text-xs text-text-gray font-semibold">
              {user.name}
            </div>
            {user.playerId && (
              <Link
                to={buildPlayerProfileRoute(user.playerId)}
                onClick={onClose}
                className="px-3 py-2 rounded-lg text-sm font-semibold text-white hover:bg-highlight-box flex items-center gap-2"
              >
                <UserIcon size={15} />
                <span>{t('nav.profile')}</span>
              </Link>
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
              className={getButtonClasses('primary', 'md', 'w-full')}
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
          </>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to={RoutePage.REGISTER}
              onClick={onClose}
              className={getButtonClasses('primary', 'md', 'w-full px-4')}
            >
              {t('nav.register')}
            </Link>
            <Link
              to={RoutePage.LOGIN}
              onClick={onClose}
              className={getButtonClasses('outline', 'md', 'w-full px-4')}
            >
              {t('nav.login')}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default MobileNavDrawer;
