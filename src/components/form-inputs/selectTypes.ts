export interface SelectOption<TMeta = unknown> {
  value: string;
  label: string;
  searchText?: string;
  meta?: TMeta;
}

export interface SelectSortCriterion<TMeta = unknown> {
  key: string;
  label: string;
  compare: (a: SelectOption<TMeta>, b: SelectOption<TMeta>) => number;
}
