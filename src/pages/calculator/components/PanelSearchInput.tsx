import { Search, X } from 'lucide-react';
import { cn } from '../../../utils';

interface PanelSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  clearLabel: string;
  role?: 'searchbox';
  className?: string;
}

export function PanelSearchInput({
  value,
  onChange,
  placeholder,
  clearLabel,
  role,
  className,
}: PanelSearchInputProps) {
  return (
    <div className={cn('relative flex items-center h-11', className)}>
      <Search
        size={16}
        className="absolute left-3.5 text-text-gray pointer-events-none"
      />
      <input
        type="text"
        role={role}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full h-full rounded-xl bg-content-box border border-box-outline pl-10 pr-9 text-sm text-white placeholder:text-text-gray focus:outline-none focus:border-red transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={clearLabel}
          className="absolute right-2.5 p-1 text-text-gray hover:text-white transition-colors cursor-pointer"
        >
          <X size={15} />
        </button>
      )}
    </div>
  );
}

export default PanelSearchInput;
