import { ChevronDown } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import { RoutePage } from '../../types';
import { cn } from '../../utils';

interface ChallengesDropdownProps {
  isOpen: boolean;
  isActive: boolean;
  onToggle: () => void;
  onCloseAll: () => void;
}

export function ChallengesDropdown({
  isOpen,
  isActive,
  onToggle,
  onCloseAll,
}: ChallengesDropdownProps) {
  const { t } = useTranslation();

  const itemClass = ({ isActive: itemActive }: { isActive: boolean }) =>
    cn(
      'px-4 py-2.5 text-sm font-semibold transition-colors text-center uppercase tracking-wide',
      itemActive
        ? 'text-red bg-box-red'
        : 'text-white hover:text-red hover:bg-highlight-box',
    );

  return (
    <div className="relative flex items-center">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        onClick={onToggle}
        className={cn(
          'flex items-center gap-1.5 text-sm font-semibold leading-5 whitespace-nowrap transition-colors cursor-pointer',
          isActive || isOpen ? 'text-red' : 'text-white hover:text-red',
        )}
      >
        <span>{t('nav.challenges')}</span>
        <ChevronDown
          size={15}
          className={cn(
            'transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute top-full left-1/2 -translate-x-1/2 mt-4 w-48 rounded-xl bg-box border-2 border-box-outline shadow-2xl py-2 flex flex-col z-50"
        >
          <NavLink
            role="menuitem"
            to={RoutePage.EVENTS}
            onClick={onCloseAll}
            className={itemClass}
          >
            {t('nav.events')}
          </NavLink>
          <NavLink role="menuitem" to={RoutePage.MAP_PACKS} onClick={onCloseAll} className={itemClass}>
            {t('mapPacks.title')}
          </NavLink>
          <NavLink
            role="menuitem"
            to={RoutePage.ROULETTE}
            onClick={onCloseAll}
            className={itemClass}
          >
            {t('nav.roulette')}
          </NavLink>
        </div>
      )}
    </div>
  );
}

export default ChallengesDropdown;
