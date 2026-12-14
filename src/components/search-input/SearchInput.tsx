import { Search, X } from 'lucide-react';
import { cn } from '../../utils';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  placeholder: string;
  clearAriaLabel: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  onClear,
  placeholder,
  clearAriaLabel,
  className,
}: SearchInputProps) {
  return (
    <div className={cn('relative flex items-center h-[56px]', className)}>
      <Search
        size={18}
        className="absolute left-4 text-text-gray pointer-events-none"
      />
      <input
        type="text"
        role="searchbox"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full h-full rounded-xl bg-box border-2 border-box-outline pl-11 pr-10 text-sm text-white placeholder:text-text-gray focus:outline-none focus:border-red transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label={clearAriaLabel}
          className="absolute right-3 p-1 text-text-gray hover:text-white transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export default SearchInput;
