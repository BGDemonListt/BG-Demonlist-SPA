import { useTranslation } from 'react-i18next';
import { ListTier } from '../../../types';
import { cn } from '../../../utils';
import type { TierFilter } from '../types/calculator.types';

interface CatalogTierTabsProps {
  activeTier: TierFilter;
  onChange: (tier: TierFilter) => void;
}

export function CatalogTierTabs({ activeTier, onChange }: CatalogTierTabsProps) {
  const { t } = useTranslation();

  const tierTabs: Array<{ value: TierFilter; label: string }> = [
    { value: 'all', label: t('calculator.catalog.allTiers') },
    { value: ListTier.MAIN, label: t('calculator.catalog.mainTier') },
    { value: ListTier.EXTENDED, label: t('calculator.catalog.extendedTier') },
    { value: ListTier.BEGINNER, label: t('calculator.catalog.beginnerTier') },
  ];

  return (
    <div
      role="tablist"
      aria-label={t('demonList.tiers.ariaLabel')}
      className="grid grid-cols-4 rounded-xl bg-content-box border border-box-outline overflow-hidden h-10"
    >
      {tierTabs.map((tab) => {
        const isActive = activeTier === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={cn(
              'px-2 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap border-r last:border-r-0 border-box-outline/70',
              isActive
                ? 'bg-box-red text-red'
                : 'text-white/85 hover:text-white hover:bg-highlight-box',
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default CatalogTierTabs;
