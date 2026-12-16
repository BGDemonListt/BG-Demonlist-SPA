import { cn } from '../../../utils';

export interface FilterPillOption<T> {
  key: string;
  value: T;
  label: string;
}

interface AdminFilterPillsProps<T> {
  options: FilterPillOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

export function AdminFilterPills<T>({
  options,
  selected,
  onSelect,
}: AdminFilterPillsProps<T>) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {options.map((option) => (
        <button
          key={option.key}
          type="button"
          onClick={() => onSelect(option.value)}
          className={cn(
            'h-10 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
            selected === option.value
              ? 'bg-box-red border-red text-white'
              : 'bg-box border-box-outline text-text-gray hover:text-white',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default AdminFilterPills;
