import {
  ChevronDown,
  LogOut,
  Menu,
  Settings,
  Shield,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import bgdlLogo from '../../assets/bgdl-logo.png';
import { useAuth } from '../../contexts/AuthContext';
import { useToastNotification } from '../../hooks/useToastNotification';
import {
  buildPlayerProfileRoute,
  Locale,
  RoutePage,
} from '../../types';
import { cn, extractApiErrorMessage, wasErrorToasted } from '../../utils';
import { getButtonClasses } from '../button/buttonStyles';
import LanguageSwitcher from './LanguageSwitcher';
import MobileNavDrawer from './MobileNavDrawer';

type OpenDropdown = 'challenges' | 'user' | null;

export function Header() {
  const { t, i18n } = useTranslation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { emitToast } = useToastNotification();
  const location = useLocation();
  const navigate = useNavigate();

  const [openDropdown, setOpenDropdown] = useState<OpenDropdown>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const currentLang = i18n.language?.toLowerCase().startsWith('en')
    ? Locale.EN
    : Locale.BG;

  const isChallengesActive =
    location.pathname.startsWith(RoutePage.EVENTS) ||
    location.pathname.startsWith(RoutePage.ROULETTE);

  const isUserMenuActive =
    location.pathname.startsWith(RoutePage.PROFILE_SETTINGS) ||
    (Boolean(user?.playerId) &&
      location.pathname === buildPlayerProfileRoute(user!.playerId!));

  useEffect(() => {
    document.documentElement.lang = currentLang;
  }, [currentLang]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLanguageChange = (lang: Locale) => {
    void i18n.changeLanguage(lang);
  };

  const handleLogout = async () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    try {
      await logout();
      emitToast(t('nav.logoutSuccess'), 'info');
      navigate(RoutePage.HOME);
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const closeAllMenus = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'flex items-center text-sm font-semibold leading-5 whitespace-nowrap transition-colors',
      isActive ? 'text-red' : 'text-white hover:text-red',
    );

  return (
    <header ref={headerRef} className="w-full pt-4 sm:pt-5 relative z-40">
      <div className="bgdl-container">
        <nav
          aria-label="Main navigation"
          className="bg-box border-2 border-box-outline rounded-xl px-4 sm:px-7 lg:px-10 h-[72px] sm:h-[78px] flex items-center justify-between gap-4"
        >
          {/* Logo */}
          <Link
            to={RoutePage.HOME}
            onClick={closeAllMenus}
            aria-label="BG Demonlist Home"
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red rounded-lg"
          >
            <img
              src={bgdlLogo}
              alt="BGDL"
              className="h-9 sm:h-10 w-auto object-contain select-none"
            />
          </Link>

          {/* Desktop Center Navigation */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-7">
            <NavLink
              to={RoutePage.DEMON_LIST}
              onClick={closeAllMenus}
              className={navLinkClass}
            >
              {t('nav.demonList')}
            </NavLink>

            <NavLink
              to={RoutePage.LEADERBOARD}
              onClick={closeAllMenus}
              className={navLinkClass}
            >
              {t('nav.leaderboard')}
            </NavLink>

            {/* Challenges Dropdown */}
            <div className="relative flex items-center">
              <button
                type="button"
                aria-expanded={openDropdown === 'challenges'}
                aria-haspopup="menu"
                onClick={() =>
                  setOpenDropdown((prev) =>
                    prev === 'challenges' ? null : 'challenges',
                  )
                }
                className={cn(
                  'flex items-center gap-1.5 text-sm font-semibold leading-5 whitespace-nowrap transition-colors cursor-pointer',
                  isChallengesActive || openDropdown === 'challenges'
                    ? 'text-red'
                    : 'text-white hover:text-red',
                )}
              >
                <span>{t('nav.challenges')}</span>
                <ChevronDown
                  size={15}
                  className={cn(
                    'transition-transform duration-200',
                    openDropdown === 'challenges' && 'rotate-180',
                  )}
                />
              </button>

              {openDropdown === 'challenges' && (
                <div
                  role="menu"
                  className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-48 rounded-xl bg-box border-2 border-box-outline shadow-2xl py-2 flex flex-col z-50"
                >
                  <NavLink
                    role="menuitem"
                    to={RoutePage.EVENTS}
                    onClick={closeAllMenus}
                    className={({ isActive }) =>
                      cn(
                        'px-4 py-2.5 text-sm font-semibold transition-colors text-center uppercase tracking-wide',
                        isActive
                          ? 'text-red bg-box-red'
                          : 'text-white hover:text-red hover:bg-highlight-box',
                      )
                    }
                  >
                    {t('nav.events')}
                  </NavLink>
                  <NavLink
                    role="menuitem"
                    to={RoutePage.ROULETTE}
                    onClick={closeAllMenus}
                    className={({ isActive }) =>
                      cn(
                        'px-4 py-2.5 text-sm font-semibold transition-colors text-center uppercase tracking-wide',
                        isActive
                          ? 'text-red bg-box-red'
                          : 'text-white hover:text-red hover:bg-highlight-box',
                      )
                    }
                  >
                    {t('nav.roulette')}
                  </NavLink>
                </div>
              )}
            </div>

            <NavLink
              to={RoutePage.RULES}
              onClick={closeAllMenus}
              className={navLinkClass}
            >
              {t('nav.rules')}
            </NavLink>

            {isAdmin && (
              <NavLink
                to={RoutePage.ADMIN}
                onClick={closeAllMenus}
                className={navLinkClass}
              >
                {t('nav.adminPanel')}
              </NavLink>
            )}

            {/* Authenticated User Dropdown */}
            {isAuthenticated && user && (
              <div className="relative flex items-center">
                <button
                  type="button"
                  aria-expanded={openDropdown === 'user'}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenDropdown((prev) => (prev === 'user' ? null : 'user'))
                  }
                  className={cn(
                    'flex items-center gap-1.5 text-sm font-semibold leading-5 whitespace-nowrap transition-colors cursor-pointer',
                    isUserMenuActive || openDropdown === 'user'
                      ? 'text-red'
                      : 'text-white hover:text-red',
                  )}
                >
                  <span className="max-w-[140px] truncate">{user.name}</span>
                  <ChevronDown
                    size={15}
                    className={cn(
                      'transition-transform duration-200',
                      openDropdown === 'user' && 'rotate-180',
                    )}
                  />
                </button>

                {openDropdown === 'user' && (
                  <div
                    role="menu"
                    className="absolute top-full right-0 mt-4 w-52 rounded-xl bg-box border-2 border-box-outline shadow-2xl py-2 flex flex-col z-50"
                  >
                    {user.playerId && (
                      <Link
                        role="menuitem"
                        to={buildPlayerProfileRoute(user.playerId)}
                        onClick={closeAllMenus}
                        className="px-4 py-2.5 text-sm font-semibold text-white hover:text-red hover:bg-highlight-box flex items-center gap-2.5 transition-colors"
                      >
                        <UserIcon size={15} />
                        <span>{t('nav.profile')}</span>
                      </Link>
                    )}

                    <Link
                      role="menuitem"
                      to={RoutePage.PROFILE_SETTINGS}
                      onClick={closeAllMenus}
                      className="px-4 py-2.5 text-sm font-semibold text-white hover:text-red hover:bg-highlight-box flex items-center gap-2.5 transition-colors"
                    >
                      <Settings size={15} />
                      <span>{t('nav.settings')}</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        role="menuitem"
                        to={RoutePage.ADMIN}
                        onClick={closeAllMenus}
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
                      onClick={handleLogout}
                      className="px-4 py-2.5 text-sm font-semibold text-red hover:bg-box-red flex items-center gap-2.5 transition-colors cursor-pointer text-left w-full"
                    >
                      <LogOut size={15} />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Right Actions + Language Toggle */}
          <div className="hidden lg:flex items-center gap-5 xl:gap-8 shrink-0">
            {isAuthenticated ? (
              <Link
                to={RoutePage.SUBMIT_RECORD}
                onClick={closeAllMenus}
                className={getButtonClasses('primary')}
              >
                {t('nav.submitRecord')}
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to={RoutePage.REGISTER}
                  onClick={closeAllMenus}
                  className={getButtonClasses('primary')}
                >
                  {t('nav.register')}
                </Link>
                <Link
                  to={RoutePage.LOGIN}
                  onClick={closeAllMenus}
                  className={getButtonClasses('outline')}
                >
                  {t('nav.login')}
                </Link>
              </div>
            )}

            <LanguageSwitcher
              currentLang={currentLang}
              onChange={handleLanguageChange}
            />
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-3">
            <LanguageSwitcher
              currentLang={currentLang}
              onChange={handleLanguageChange}
              compact
            />

            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg border border-box-outline bg-content-box text-white hover:border-red transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <MobileNavDrawer
            user={user}
            isAuthenticated={isAuthenticated}
            isAdmin={isAdmin}
            onClose={closeAllMenus}
            onLogout={handleLogout}
          />
        )}
      </div>
    </header>
  );
}

export default Header;
