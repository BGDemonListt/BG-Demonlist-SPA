import {
  ChevronDown,
  LogOut,
  Settings,
  Shield,
  User as UserIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  buildPlayerProfileRoute,
  RoutePage,
  type IPublicUser,
} from '../../types';
import { cn } from '../../utils';

interface UserMenuDropdownProps {
  user: IPublicUser;
  isAdmin: boolean;
  isOpen: boolean;
  isActive: boolean;
  onToggle: () => void;
  onCloseAll: () => void;
  onLogout: () => void;
}

export function UserMenuDropdown({
  user,
  isAdmin,
  isOpen,
  isActive,
  onToggle,
  onCloseAll,
  onLogout,
}: UserMenuDropdownProps) {
  const { t } = useTranslation();
  const profileRoute = user.playerId ? buildPlayerProfileRoute(user.playerId) : null;
  const accountClassName = cn(
    'text-sm font-semibold leading-5 whitespace-nowrap transition-colors',
    isActive || isOpen ? 'text-red' : 'text-white hover:text-red',
  );

  return (
    <div className="relative flex items-center">
      {profileRoute && (
        <Link
          to={profileRoute}
          onClick={onCloseAll}
          className={cn(accountClassName, 'max-w-[140px] truncate')}
        >
          {user.name}
        </Link>
      )}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label={profileRoute ? t(isOpen ? 'common.closeMenu' : 'common.openMenu') : undefined}
        onClick={onToggle}
        className={cn(
          accountClassName,
          'flex items-center cursor-pointer',
          profileRoute ? 'rounded-md p-1' : 'gap-1.5',
        )}
      >
        {!profileRoute && <span className="max-w-[140px] truncate">{user.name}</span>}
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={cn(
            'transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute top-full right-0 mt-4 w-52 rounded-xl bg-box border-2 border-box-outline shadow-2xl py-2 flex flex-col z-50"
        >
          {profileRoute && (
            <Link
              role="menuitem"
              to={profileRoute}
              onClick={onCloseAll}
              className="px-4 py-2.5 text-sm font-semibold text-white hover:text-red hover:bg-highlight-box flex items-center gap-2.5 transition-colors"
            >
              <UserIcon size={15} />
              <span>{t('nav.profile')}</span>
            </Link>
          )}

          <Link
            role="menuitem"
            to={RoutePage.PROFILE_SETTINGS}
            onClick={onCloseAll}
            className="px-4 py-2.5 text-sm font-semibold text-white hover:text-red hover:bg-highlight-box flex items-center gap-2.5 transition-colors"
          >
            <Settings size={15} />
            <span>{t('nav.settings')}</span>
          </Link>

          {isAdmin && (
            <Link
              role="menuitem"
              to={RoutePage.ADMIN}
              onClick={onCloseAll}
              className="px-4 py-2.5 text-sm font-semibold text-white hover:text-red hover:bg-highlight-box flex items-center gap-2.5 transition-colors"
            >
              <Shield size={15} />
              <span>{t('nav.adminPanel')}</span>
            </Link>
          )}

          <div className="my-1.5 border-t border-box-outline" />

          <button
            role="menuitem"
            type="button"
            onClick={onLogout}
            className="px-4 py-2.5 text-sm font-semibold text-red hover:bg-box-red flex items-center gap-2.5 transition-colors cursor-pointer text-left w-full"
          >
            <LogOut size={15} />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default UserMenuDropdown;
