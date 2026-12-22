import type { KeyboardEvent, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import { ListTier } from '../../../types';
import { cn } from '../../../utils';

interface ListTierTabsProps {
  activeTier: ListTier;
  onChange: (tier: ListTier) => void;
  panelId: string;
  ref?: Ref<HTMLDivElement>;
}

const TIER_OPTIONS: Array<{ value: ListTier; labelKey: string }> = [
  { value: ListTier.MAIN, labelKey: 'demonList.tiers.main' },
  { value: ListTier.EXTENDED, labelKey: 'demonList.tiers.extended' },
  { value: ListTier.BEGINNER, labelKey: 'demonList.tiers.beginner' },
];

export function ListTierTabs({ activeTier, onChange, panelId, ref }: ListTierTabsProps) {
  const { t } = useTranslation();
  const activeIndex = TIER_OPTIONS.findIndex(({ value }) => value === activeTier);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = TIER_OPTIONS.length - 1;
    let next: number;
    switch (event.key) {
      case 'ArrowLeft': next = index === 0 ? last : index - 1; break;
      case 'ArrowRight': next = index === last ? 0 : index + 1; break;
      case 'Home': next = 0; break;
      case 'End': next = last; break;
      default: return;
    }
    event.preventDefault();
    event.currentTarget.parentElement?.querySelectorAll('button')[next]?.focus();
    if (next !== activeIndex) onChange(TIER_OPTIONS[next].value);
  };

  return (
    <div
      ref={ref}
      role="tablist"
      aria-label={t('demonList.tiers.ariaLabel')}
      className="relative grid grid-cols-3 rounded-xl bg-box border-2 border-box-outline overflow-hidden h-14"
    >
      <span
        aria-hidden="true"
        className="bgdl-tier-highlight pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-box-red"
        style={{ translate: `${activeIndex * 100}%` }}
      />
      {TIER_OPTIONS.map((option, index) => {
        const isActive = activeTier === option.value;
        return (
          <button
            key={option.value}
            id={`${panelId}-${option.value}`}
            role="tab"
            type="button"
            aria-selected={isActive}
            aria-controls={panelId}
            tabIndex={isActive ? 0 : -1}
            onClick={() => { if (!isActive) onChange(option.value); }}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              'relative flex items-center justify-center whitespace-nowrap px-2 sm:px-5 text-xs sm:text-sm font-semibold border-r last:border-r-0 border-box-outline/60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-red',
              isActive ? 'text-red' : 'text-white/90 hover:text-white hover:bg-highlight-box',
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
