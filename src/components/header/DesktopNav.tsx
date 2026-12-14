import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { RoutePage, type IPublicUser } from '../../types';
import { cn } from '../../utils';
import ChallengesDropdown from './ChallengesDropdown';
import UserMenuDropdown from './UserMenuDropdown';

export type OpenDropdown = 'challenges' | 'user' | null;

interface DesktopNavProps {
  user: IPublicUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  openDropdown: OpenDropdown;
  isChallengesActive: boolean;
  isUserMenuActive: boolean;
  onToggleDropdown: (target: Exclude<OpenDropdown, null>) => void;
  onCloseAll: () => void;
  onLogout: () => void;
}

export function DesktopNav({
  user,
  isAuthenticated,
  isAdmin,
  openDropdown,
  isChallengesActive,
  isUserMenuActive,
  onToggleDropdown,
  onCloseAll,
  onLogout,
}: DesktopNavProps) {
  const { t } = useTranslation();

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center text-sm font-semibold leading-5 whitespace-nowrap transition-colors',
      isActive ? 'text-red' : 'text-white hover:text-red',
    );

  return (
    <div className="hidden lg:flex items-center gap-6 xl:gap-7">
      <NavLink to={RoutePage.DEMON_LIST} onClick={onCloseAll} className={navLinkClass}>
        {t('nav.demonList')}
      </NavLink>
      <NavLink to={RoutePage.LEADERBOARD} onClick={onCloseAll} className={navLinkClass}>
        {t('nav.leaderboard')}
      </NavLink>
      <NavLink to={RoutePage.CALCULATOR} onClick={onCloseAll} className={navLinkClass}>
        {t('nav.calculator')}
      </NavLink>

      <ChallengesDropdown
        isOpen={openDropdown === 'challenges'}
        isActive={isChallengesActive}
        onToggle={() => onToggleDropdown('challenges')}
        onCloseAll={onCloseAll}
      />

      <NavLink to={RoutePage.RULES} onClick={onCloseAll} className={navLinkClass}>
        {t('nav.rules')}
      </NavLink>

      {isAdmin && (
        <NavLink to={RoutePage.ADMIN} onClick={onCloseAll} className={navLinkClass}>
          {t('nav.adminPanel')}
        </NavLink>
      )}

      {isAuthenticated && user && (
        <UserMenuDropdown
          user={user}
          isAdmin={isAdmin}
          isOpen={openDropdown === 'user'}
          isActive={isUserMenuActive}
          onToggle={() => onToggleDropdown('user')}
          onCloseAll={onCloseAll}
          onLogout={onLogout}
        />
      )}
    </div>
  );
}

export default DesktopNav;
