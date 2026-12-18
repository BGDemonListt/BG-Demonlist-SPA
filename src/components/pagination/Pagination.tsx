import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../utils';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

function getVisiblePages(current: number, total: number): Array<number | '...'> {
  if (total <= 5) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }

  const pages: Array<number | '...'> = [1];

  if (current > 3) pages.push('...');

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p++) {
    pages.push(p);
  }

  if (current < total - 2) pages.push('...');

  pages.push(total);
  return pages;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className,
}: PaginationProps) {
  const { t } = useTranslation();

  if (totalPages <= 1) return null;

  const pages = getVisiblePages(currentPage, totalPages);

  return (
    <nav
      aria-label={t('common.pagination')}
      className={cn('flex items-center justify-center gap-2', className)}
    >
      <button
        type="button"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label={t('common.previousPage')}
        className="w-9 h-9 rounded-lg border border-box-red-outline bg-box-red text-red flex items-center justify-center hover:bg-red hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft size={16} />
      </button>

      {pages.map((item, idx) =>
        item === '...' ? (
          <span
            key={`ellipsis-${idx}`}
            className="w-9 h-9 rounded-lg border border-box-outline bg-content-box text-text-gray text-sm flex items-center justify-center select-none"
          >
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === currentPage ? 'page' : undefined}
            className={cn(
              'w-9 h-9 rounded-lg text-sm font-semibold flex items-center justify-center transition-colors cursor-pointer',
              item === currentPage
                ? 'bg-red text-white border border-red'
                : 'bg-content-box text-text-gray border border-box-outline hover:text-white hover:border-red/60',
            )}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label={t('common.nextPage')}
        className="w-9 h-9 rounded-lg border border-box-red-outline bg-box-red text-red flex items-center justify-center hover:bg-red hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}

export default Pagination;
