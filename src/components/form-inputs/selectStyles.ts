import type { GroupBase, StylesConfig } from 'react-select';

export type SelectSize = 'sm' | 'md' | 'lg';

const MIN_HEIGHT: Record<SelectSize, string> = {
  sm: '40px',
  md: '44px',
  lg: '54px',
};

export function createSelectStyles<TOption>(
  hasError: boolean,
  size: SelectSize = 'md',
): StylesConfig<TOption, false, GroupBase<TOption>> {
  return {
    control: (base, state) => ({
      ...base,
      minHeight: MIN_HEIGHT[size],
      backgroundColor: '#1b1b23',
      borderColor: hasError
        ? '#f9133e'
        : state.isFocused
          ? '#f9133e'
          : '#313140',
      borderWidth: size === 'lg' ? '2px' : '1px',
      borderRadius: '0.75rem',
      boxShadow: 'none',
      cursor: state.isDisabled ? 'not-allowed' : 'pointer',
      opacity: state.isDisabled ? 0.6 : 1,
      '&:hover': {
        borderColor: hasError ? '#f9133e' : '#f9133e',
      },
    }),
    valueContainer: (base) => ({
      ...base,
      padding: size === 'sm' ? '2px 10px' : '2px 14px',
      color: '#ffffff',
      fontSize: size === 'sm' ? '0.8125rem' : '0.875rem',
    }),
    input: (base) => ({
      ...base,
      color: '#ffffff',
      margin: 0,
      padding: 0,
    }),
    placeholder: (base) => ({
      ...base,
      color: '#9b9ba8',
    }),
    singleValue: (base) => ({
      ...base,
      color: '#ffffff',
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: '#14141a',
      border: '2px solid #313140',
      borderRadius: '0.75rem',
      overflow: 'hidden',
      boxShadow: '0 20px 35px -10px rgba(0, 0, 0, 0.75)',
      zIndex: 9999,
    }),
    menuPortal: (base) => ({
      ...base,
      zIndex: 9999,
    }),
    menuList: (base) => ({
      ...base,
      paddingTop: 0,
      paddingBottom: '4px',
      maxHeight: '280px',
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? '#261419'
        : state.isFocused
          ? '#242430'
          : 'transparent',
      color: state.isSelected ? '#f9133e' : '#ffffff',
      fontSize: '0.875rem',
      padding: '9px 14px',
      cursor: 'pointer',
      '&:active': {
        backgroundColor: '#261419',
      },
    }),
    indicatorSeparator: () => ({ display: 'none' }),
    dropdownIndicator: (base, state) => ({
      ...base,
      color: state.isFocused ? '#f9133e' : '#9b9ba8',
      padding: '0 10px',
      '&:hover': { color: '#ffffff' },
    }),
    clearIndicator: (base) => ({
      ...base,
      color: '#9b9ba8',
      padding: '0 4px',
      '&:hover': { color: '#f9133e' },
    }),
    noOptionsMessage: (base) => ({
      ...base,
      color: '#9b9ba8',
      fontSize: '0.8125rem',
    }),
    loadingMessage: (base) => ({
      ...base,
      color: '#9b9ba8',
      fontSize: '0.8125rem',
    }),
  };
}
