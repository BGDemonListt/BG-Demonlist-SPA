import { Check, ChevronDown, Search } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import FormErrorWrapper from '../../../components/form-error-wrapper/FormErrorWrapper';
import { useClickOutside } from '../../../hooks/browser/useClickOutside';
import type { IDemonSummary } from '../../../types';
import { cn } from '../../../utils';

interface DemonSelectDropdownProps {
  demons: IDemonSummary[];
  value: string;
  onChange: (demonId: string) => void;
  error?: string;
  isLoading?: boolean;
}

export function DemonSelectDropdown({
  demons,
  value,
  onChange,
  error,
  isLoading = false,
}: DemonSelectDropdownProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setIsOpen(false), { enabled: isOpen });

  const selectedDemon = useMemo(
    () => demons.find((d) => d.id === value) ?? null,
    [demons, value],
  );

  const filteredDemons = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return demons;
    return demons.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.creator.toLowerCase().includes(q) ||
        String(d.position) === q ||
        String(d.levelId).includes(q),
    );
  }, [demons, query]);

  return (
    <FormErrorWrapper error={error}>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          disabled={isLoading}
          onClick={() => setIsOpen((prev) => !prev)}
          className={cn(
            'w-full h-[52px] px-4 rounded-xl bg-content-box border text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer text-left',
            error
              ? 'border-red'
              : isOpen
                ? 'border-red'
                : 'border-box-outline hover:border-red/60',
            isLoading && 'opacity-60 cursor-wait',
          )}
        >
          <span className="flex items-center gap-3 min-w-0">
            <ChevronDown
              size={16}
              className={cn(
                'text-text-gray shrink-0 transition-transform duration-200',
                isOpen && 'rotate-180 text-red',
              )}
            />
            {selectedDemon ? (
              <span className="flex items-center gap-2.5 min-w-0">
                <span className="text-red font-semibold shrink-0">
                  #{selectedDemon.position}
                </span>
                <span className="text-white font-medium truncate">
                  {selectedDemon.name}
                </span>
                <span className="text-xs text-text-gray truncate hidden sm:inline">
                  — {selectedDemon.creator}
                </span>
              </span>
            ) : (
              <span className="text-text-gray truncate">
                {isLoading
                  ? t('submitRecord.loadingDemons')
                  : t('submitRecord.selectDemonPlaceholder')}
              </span>
            )}
          </span>
        </button>

        {isOpen && (
          <div className="absolute left-0 right-0 mt-2 rounded-xl bg-box border-2 border-box-outline shadow-2xl z-40 overflow-hidden">
            <div className="p-2.5 border-b border-box-outline">
              <div className="relative flex items-center">
                <Search
                  size={15}
                  className="absolute left-3 text-text-gray pointer-events-none"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('submitRecord.searchDemonPlaceholder')}
                  aria-label={t('submitRecord.searchDemonPlaceholder')}
                  autoFocus
                  className="w-full h-9 rounded-lg bg-content-box border border-box-outline pl-9 pr-3 text-sm text-white placeholder:text-text-gray focus:outline-none focus:border-red transition-colors"
                />
              </div>
            </div>

            <div
              role="listbox"
              aria-label={t('submitRecord.levelLabel')}
              className="max-h-[260px] overflow-y-auto p-1.5 flex flex-col gap-0.5"
            >
              {filteredDemons.length === 0 ? (
                <p className="py-6 text-center text-xs text-text-gray">
                  {t('submitRecord.noDemonsMatch')}
                </p>
              ) : (
                filteredDemons.map((demon) => {
                  const isSelected = demon.id === value;
                  return (
                    <button
                      key={demon.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(demon.id);
                        setIsOpen(false);
                        setQuery('');
                      }}
                      className={cn(
                        'w-full px-3 py-2.5 rounded-lg text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer text-left',
                        isSelected
                          ? 'bg-box-red text-white'
                          : 'text-white hover:bg-highlight-box',
                      )}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span className="text-red font-semibold w-10 shrink-0">
                          #{demon.position}
                        </span>
                        <span className="font-medium truncate">
                          {demon.name}
                        </span>
                        <span className="text-xs text-text-gray truncate">
                          {demon.creator}
                        </span>
                      </span>
                      {isSelected && (
                        <Check size={15} className="text-red shrink-0" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </FormErrorWrapper>
  );
}

export default DemonSelectDropdown;
