import { ArrowUpDown } from 'lucide-react';
import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { components, type GroupBase, type MenuListProps } from 'react-select';
import { cn } from '../../utils';
import { SelectSortContext } from './selectSortContext';
import type { SelectOption } from './selectTypes';

export function SortableMenuList<TMeta = unknown>(
  props: MenuListProps<SelectOption<TMeta>, false, GroupBase<SelectOption<TMeta>>>,
) {
  const { t } = useTranslation();
  const sortCtx = useContext(SelectSortContext);

  return (
    <components.MenuList {...props}>
      {sortCtx && sortCtx.criteria.length > 1 && (
        <div
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          className="sticky top-0 z-10 flex items-center gap-1.5 flex-wrap px-3 py-2 bg-box border-b border-box-outline"
        >
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-text-gray mr-0.5">
            <ArrowUpDown size={11} />
            {t('common.selectSort.label')}
          </span>
          {sortCtx.criteria.map((criterion) => (
            <button
              key={criterion.key}
              type="button"
              onClick={() => sortCtx.onSortChange(criterion.key)}
              className={cn(
                'px-2 py-0.5 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer',
                sortCtx.sortKey === criterion.key
                  ? 'bg-box-red border-red text-white'
                  : 'bg-content-box border-box-outline text-text-gray hover:text-white',
              )}
            >
              {criterion.label}
            </button>
          ))}
        </div>
      )}
      {props.children}
    </components.MenuList>
  );
}
