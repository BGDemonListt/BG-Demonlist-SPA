import { useTranslation } from 'react-i18next';
import { ListTier } from '../../../types';
import { cn } from '../../../utils';

interface ListTierTabsProps {
  activeTier: ListTier;
  onChange: (tier: ListTier) => void;
}

const TIER_OPTIONS: Array<{ value: ListTier; labelKey: string }> = [
  { value: ListTier.MAIN, labelKey: 'demonList.tiers.main' },
  { value: ListTier.EXTENDED, labelKey: 'demonList.tiers.extended' },
  { value: ListTier.BEGINNER, labelKey: 'demonList.tiers.beginner' },
];

export function ListTierTabs({ activeTier, onChange }: ListTierTabsProps) {
  const { t } = useTranslation();

  return (
    <div
      role="tablist"
      aria-label={t('demonList.tiers.ariaLabel')}
      className="grid grid-cols-3 rounded-xl bg-box border-2 border-box-outline overflow-hidden h-[56px]"
    >
      {TIER_OPTIONS.map((option) => {
        const isActive = activeTier === option.value;
        return (
          <button
            key={option.value}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              'px-3 sm:px-5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center justify-center border-r last:border-r-0 border-box-outline/60',
              isActive
                ? 'bg-box-red text-red'
                : 'text-white/90 hover:text-white hover:bg-highlight-box',
            )}
          >
            {t(option.labelKey)}
          </button>
        );
      })}
    </div>
  );
}

export default ListTierTabs;
