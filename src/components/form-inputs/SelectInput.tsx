import type { Ref, SelectHTMLAttributes } from 'react';
import { cn } from '../../utils';
import FormErrorWrapper from '../form-error-wrapper/FormErrorWrapper';
import { BASE_INPUT_CLASSES } from './baseInputClasses';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectInputProps
  extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  ref?: Ref<HTMLSelectElement>;
}

export function SelectInput({
  label,
  helperText,
  error,
  options,
  placeholder,
  className,
  id,
  ref,
  ...props
}: SelectInputProps) {
  const inputId = id || props.name;
  return (
    <FormErrorWrapper error={error}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-white mb-1.5"
        >
          {label}
        </label>
      )}
      {helperText && (
        <p className="text-xs text-text-gray mb-2">{helperText}</p>
      )}
      <select
        ref={ref}
        id={inputId}
        className={cn(
          BASE_INPUT_CLASSES,
          'cursor-pointer',
          Boolean(error) && 'border-red',
          className,
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-box text-white">
            {opt.label}
          </option>
        ))}
      </select>
    </FormErrorWrapper>
  );
}

export default SelectInput;
