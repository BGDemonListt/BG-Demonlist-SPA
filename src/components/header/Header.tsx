import { Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router';
import bgdlLogo from '../../assets/bgdl-logo.png';
import { useAuth } from '../../contexts/AuthContext';
import { useClickOutside } from '../../hooks/browser/useClickOutside';
import { useToastNotification } from '../../hooks/useToastNotification';
import { buildPlayerProfileRoute, Locale, RoutePage } from '../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../utils';
import DesktopNav, { type OpenDropdown } from './DesktopNav';
import HeaderAuthActions from './HeaderAuthActions';
import LanguageSwitcher from './LanguageSwitcher';
import MobileNavDrawer from './MobileNavDrawer';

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
    location.pathname.startsWith(RoutePage.MAP_PACKS) ||
    location.pathname.startsWith(RoutePage.ROULETTE);

  const isUserMenuActive =
    location.pathname.startsWith(RoutePage.PROFILE_SETTINGS) ||
    (Boolean(user?.playerId) &&
      location.pathname === buildPlayerProfileRoute(user!.playerId!));

  useEffect(() => {
    document.documentElement.lang = currentLang;
  }, [currentLang]);

  const closeAllMenus = () => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  useClickOutside(headerRef, closeAllMenus, {
    enabled: openDropdown !== null || mobileMenuOpen,
  });

  const handleLanguageChange = (lang: Locale) => {
    void i18n.changeLanguage(lang);
  };

  const handleLogout = async () => {
    closeAllMenus();
    try {
      await logout();
      navigate(RoutePage.HOME);
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <header ref={headerRef} className="w-full pt-4 sm:pt-5 relative z-40">
      <div className="bgdl-container">
        <nav
          aria-label={t('common.mainNav')}
          className="bgdl-frosted-nav bg-box border-2 border-box-outline rounded-xl px-4 sm:px-7 lg:px-10 h-[72px] sm:h-[78px] flex items-center justify-between gap-4"
        >
          <Link
            to={RoutePage.HOME}
            onClick={closeAllMenus}
            aria-label={t('common.homeLink')}
            className="relative flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red rounded-lg"
          >
            <img
              src={bgdlLogo}
              alt="BGDL"
              className="h-9 sm:h-10 w-auto object-contain select-none"
            />
            <span className="bgdl-logo-hat" aria-hidden="true" />
          </Link>

          <DesktopNav
            user={user}
            isAuthenticated={isAuthenticated}
            isAdmin={isAdmin}
            openDropdown={openDropdown}
            isChallengesActive={isChallengesActive}
            isUserMenuActive={isUserMenuActive}
            onToggleDropdown={(target) =>
              setOpenDropdown((prev) => (prev === target ? null : target))
            }
            onCloseAll={closeAllMenus}
            onLogout={handleLogout}
          />

          <div className="hidden lg:flex items-center gap-5 xl:gap-8 shrink-0">
            <HeaderAuthActions
              isAuthenticated={isAuthenticated}
              onActionClick={closeAllMenus}
            />
            <LanguageSwitcher currentLang={currentLang} onChange={handleLanguageChange} />
          </div>

          <div className="flex lg:hidden items-center gap-3">
            <LanguageSwitcher currentLang={currentLang} onChange={handleLanguageChange} compact />
            <button
              type="button"
              aria-label={mobileMenuOpen ? t('common.closeMenu') : t('common.openMenu')}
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
