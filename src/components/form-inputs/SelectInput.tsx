import { useId, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Select, { type InputActionMeta, type SingleValue } from 'react-select';
import FormErrorWrapper from '../form-error-wrapper/FormErrorWrapper';
import { SelectSortContext } from './selectSortContext';
import { createSelectStyles, type SelectSize } from './selectStyles';
import type { SelectOption, SelectSortCriterion } from './selectTypes';
import { SortableMenuList } from './SortableMenuList';

export interface SelectInputProps<TMeta = unknown> {
  label?: string;
  helperText?: string;
  error?: string;
  id?: string;
  name?: string;
  ariaLabel?: string;
  options: SelectOption<TMeta>[];
  value?: string | null;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
  isClearable?: boolean;
  isSearchable?: boolean;
  onSearchChange?: (input: string) => void;
  serverFiltered?: boolean;
  sortCriteria?: SelectSortCriterion<TMeta>[];
  defaultSortKey?: string;
  formatOptionLabel?: (option: SelectOption<TMeta>) => ReactNode;
  size?: SelectSize;
  className?: string;
  noOptionsMessage?: string;
}

const SORTABLE_COMPONENTS = { MenuList: SortableMenuList };

export function SelectInput<TMeta = unknown>({
  label,
  helperText,
  error,
  id,
  name,
  ariaLabel,
  options,
  value = '',
  onValueChange,
  placeholder,
  disabled = false,
  isLoading = false,
  isClearable = false,
  isSearchable = true,
  onSearchChange,
  serverFiltered = false,
  sortCriteria,
  defaultSortKey,
  formatOptionLabel,
  size = 'md',
  className,
  noOptionsMessage,
}: SelectInputProps<TMeta>) {
  const { t } = useTranslation();
  const generatedId = useId();
  const inputId = id || name || generatedId;
  const [sortKey, setSortKey] = useState(
    defaultSortKey ?? sortCriteria?.[0]?.key ?? 'default',
  );

  const sortedOptions = useMemo(() => {
    const criterion = sortCriteria?.find((c) => c.key === sortKey);
    if (!criterion || criterion.key === 'default') return options;
    return [...options].sort(criterion.compare);
  }, [options, sortCriteria, sortKey]);

  const selectedOption = useMemo(
    () => sortedOptions.find((opt) => opt.value === (value ?? '')) ?? null,
    [sortedOptions, value],
  );

  const styles = useMemo(
    () => createSelectStyles<SelectOption<TMeta>>(Boolean(error), size),
    [error, size],
  );

  const sortContextValue = useMemo(
    () =>
      sortCriteria && sortCriteria.length > 1
        ? {
            criteria: sortCriteria as SelectSortCriterion<unknown>[],
            sortKey,
            onSortChange: setSortKey,
          }
        : null,
    [sortCriteria, sortKey],
  );

  const handleChange = (next: SingleValue<SelectOption<TMeta>>) => {
    onValueChange(next?.value ?? '');
  };

  const handleInputChange = (nextInput: string, meta: InputActionMeta) => {
    if (onSearchChange && meta.action === 'input-change') {
      onSearchChange(nextInput);
    }
  };

  return (
    <FormErrorWrapper error={error} className={className}>
      {label && (
        <label htmlFor={inputId} className="block text-sm font-semibold text-white mb-1.5">
          {label}
        </label>
      )}
      {helperText && <p className="text-xs text-text-gray mb-2">{helperText}</p>}
      <SelectSortContext.Provider value={sortContextValue}>
        <Select<SelectOption<TMeta>, false>
          inputId={inputId}
          name={name}
          aria-label={ariaLabel ?? label ?? placeholder}
          options={sortedOptions}
          value={selectedOption}
          onChange={handleChange}
          onInputChange={onSearchChange ? handleInputChange : undefined}
          placeholder={placeholder ?? ''}
          isDisabled={disabled}
          isLoading={isLoading}
          isClearable={isClearable}
          isSearchable={isSearchable}
          styles={styles}
          menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
          menuPosition="fixed"
          formatOptionLabel={formatOptionLabel}
          components={sortContextValue ? SORTABLE_COMPONENTS : undefined}
          filterOption={
            serverFiltered
              ? null
              : (candidate, input) => {
                  const q = input.trim().toLowerCase();
                  if (!q) return true;
                  const haystack = `${candidate.data.label} ${candidate.data.searchText ?? ''}`.toLowerCase();
                  return haystack.includes(q);
                }
          }
          noOptionsMessage={() => noOptionsMessage ?? t('common.selectSort.noOptions')}
        />
      </SelectSortContext.Provider>
    </FormErrorWrapper>
  );
}

export default SelectInput;
