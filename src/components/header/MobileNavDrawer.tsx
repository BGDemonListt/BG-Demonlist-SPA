import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { RoutePage, type IPublicUser } from '../../types';
import { cn } from '../../utils';
import MobileAuthSection from './MobileAuthSection';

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
        <NavLink to={RoutePage.MAP_PACKS} onClick={onClose} className={mobileSubNavClass}>
          {t('mapPacks.title')}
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

      <MobileAuthSection
        user={user}
        isAuthenticated={isAuthenticated}
        onClose={onClose}
        onLogout={onLogout}
      />
    </div>
  );
}

export default MobileNavDrawer;
