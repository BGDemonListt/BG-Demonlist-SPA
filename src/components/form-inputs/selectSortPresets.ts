import type { TFunction } from 'i18next';
import type { SelectOption, SelectSortCriterion } from './selectTypes';

export function createAlphaSortCriteria<TMeta = unknown>(
  t: TFunction,
): SelectSortCriterion<TMeta>[] {
  return [
    {
      key: 'default',
      label: t('common.selectSort.default'),
      compare: () => 0,
    },
    {
      key: 'az',
      label: t('common.selectSort.nameAsc'),
      compare: (a, b) => a.label.localeCompare(b.label),
    },
    {
      key: 'za',
      label: t('common.selectSort.nameDesc'),
      compare: (a, b) => b.label.localeCompare(a.label),
    },
  ];
}

export function createRankedSortCriteria<TMeta>(
  t: TFunction,
  getRank: (meta: TMeta | undefined) => number | null | undefined,
  getName?: (option: SelectOption<TMeta>) => string,
): SelectSortCriterion<TMeta>[] {
  const rankOf = (opt: SelectOption<TMeta>) => getRank(opt.meta) ?? Number.MAX_SAFE_INTEGER;
  const nameOf = (opt: SelectOption<TMeta>) => (getName ? getName(opt) : opt.label);

  return [
    {
      key: 'rank-asc',
      label: t('common.selectSort.rankAsc'),
      compare: (a, b) => rankOf(a) - rankOf(b) || nameOf(a).localeCompare(nameOf(b)),
    },
    {
      key: 'rank-desc',
      label: t('common.selectSort.rankDesc'),
      compare: (a, b) => {
        const ra = getRank(a.meta) ?? -1;
        const rb = getRank(b.meta) ?? -1;
        return rb - ra || nameOf(a).localeCompare(nameOf(b));
      },
    },
    {
      key: 'az',
      label: t('common.selectSort.nameAsc'),
      compare: (a, b) => nameOf(a).localeCompare(nameOf(b)),
    },
    {
      key: 'za',
      label: t('common.selectSort.nameDesc'),
      compare: (a, b) => nameOf(b).localeCompare(nameOf(a)),
    },
  ];
}
