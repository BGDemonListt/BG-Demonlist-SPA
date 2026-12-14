import { ChevronDown, Filter, Globe } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { BulgarianRegion, Locale, type IRegion } from '../../../types';
import { cn } from '../../../utils';

interface RegionDropdownProps {
  regions: IRegion[];
  selectedRegion: BulgarianRegion | null;
  onChange: (region: BulgarianRegion | null) => void;
}

export function RegionDropdown({
  regions,
  selectedRegion,
  onChange,
}: RegionDropdownProps) {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isBg = !i18n.language?.toLowerCase().startsWith(Locale.EN);
  const activeRegion = selectedRegion
    ? regions.find((r) => r.code === selectedRegion) ?? null
    : null;

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const getLabel = (region: IRegion) => (isBg ? region.nameBg : region.name);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'w-full h-[56px] px-4 rounded-xl border-2 text-sm font-semibold inline-flex items-center justify-between gap-2.5 transition-colors cursor-pointer whitespace-nowrap',
          isOpen || selectedRegion
            ? 'bg-box-red border-red text-white'
            : 'bg-box border-box-outline text-white hover:border-red/70',
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {activeRegion ? (
            <RegionFlag region={activeRegion} size="sm" />
          ) : (
            <Filter size={15} className="text-text-gray shrink-0" />
          )}
          <span className="truncate underline decoration-dotted underline-offset-4 decoration-box-outline">
            {activeRegion ? getLabel(activeRegion) : t('leaderboard.allBulgaria')}
          </span>
        </span>
        <ChevronDown
          size={15}
          className={cn(
            'text-text-gray shrink-0 transition-transform duration-200',
            isOpen && 'rotate-180',
          )}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={t('leaderboard.selectRegion')}
          className="absolute right-0 mt-2 w-full min-w-[220px] max-h-[340px] overflow-y-auto rounded-xl bg-box border-2 border-box-outline shadow-2xl py-1.5 z-40"
        >
          <button
            type="button"
            role="option"
            aria-selected={selectedRegion === null}
            onClick={() => {
              onChange(null);
              setIsOpen(false);
            }}
            className={cn(
              'w-full px-3.5 py-2.5 text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer text-left',
              selectedRegion === null
                ? 'bg-box-red text-red'
                : 'text-white hover:bg-highlight-box',
            )}
          >
            <Globe size={16} className="shrink-0 text-text-gray" />
            <span>{t('leaderboard.allBulgaria')}</span>
          </button>

          <div className="my-1 border-t border-box-outline/70" />

          {regions.map((region) => {
            const isSelected = selectedRegion === region.code;
            return (
              <button
                key={region.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(region.code);
                  setIsOpen(false);
                }}
                className={cn(
                  'w-full px-3.5 py-2 text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer text-left',
                  isSelected
                    ? 'bg-box-red text-red'
                    : 'text-white hover:bg-highlight-box',
                )}
              >
                <RegionFlag region={region} size="sm" />
                <span className="truncate">{getLabel(region)}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default RegionDropdown;
