import { createContext } from 'react';
import type { SelectSortCriterion } from './selectTypes';

export interface SelectSortContextValue {
  criteria: SelectSortCriterion<unknown>[];
  sortKey: string;
  onSortChange: (key: string) => void;
}

export const SelectSortContext = createContext<SelectSortContextValue | null>(null);
