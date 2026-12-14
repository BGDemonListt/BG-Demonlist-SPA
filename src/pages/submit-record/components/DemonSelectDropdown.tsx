import { ChevronDown } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import FormErrorWrapper from '../../../components/form-error-wrapper/FormErrorWrapper';
import { useClickOutside } from '../../../hooks/browser/useClickOutside';
import type { IDemonSummary } from '../../../types';
import { cn } from '../../../utils';
import DemonSelectMenu from './DemonSelectMenu';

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
  const containerRef = useRef<HTMLDivElement>(null);

  useClickOutside(containerRef, () => setIsOpen(false), { enabled: isOpen });

  const selectedDemon = useMemo(
    () => demons.find((d) => d.id === value) ?? null,
    [demons, value],
  );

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
          <DemonSelectMenu
            demons={demons}
            selectedId={value}
            onSelect={(demonId) => {
              onChange(demonId);
              setIsOpen(false);
            }}
          />
        )}
      </div>
    </FormErrorWrapper>
  );
}

export default DemonSelectDropdown;
