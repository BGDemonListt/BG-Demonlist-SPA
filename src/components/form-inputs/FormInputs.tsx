import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from '../../utils';
import FormErrorWrapper from '../form-error-wrapper/FormErrorWrapper';

const BASE_INPUT_CLASSES =
  'w-full rounded-xl bg-content-box border border-box-outline px-4 py-3 text-sm text-white placeholder:text-text-gray/70 focus:outline-none focus:border-red transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: ReactNode;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(
  ({ label, helperText, error, leftIcon, className, id, ...props }, ref) => {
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
        <div className="relative flex items-center">
          {leftIcon && (
            <span className="absolute left-3.5 text-text-gray pointer-events-none flex items-center">
              {leftIcon}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              BASE_INPUT_CLASSES,
              Boolean(leftIcon) && 'pl-10',
              Boolean(error) && 'border-red',
              className,
            )}
            {...props}
          />
        </div>
      </FormErrorWrapper>
    );
  },
);
TextInput.displayName = 'TextInput';

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ label, helperText, error, className, id, rows = 4, ...props }, ref) => {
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
        <textarea
          ref={ref}
          id={inputId}
          rows={rows}
          className={cn(
            BASE_INPUT_CLASSES,
            'resize-y min-h-[100px]',
            Boolean(error) && 'border-red',
            className,
          )}
          {...props}
        />
      </FormErrorWrapper>
    );
  },
);
TextArea.displayName = 'TextArea';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const SelectInput = forwardRef<HTMLSelectElement, SelectInputProps>(
  (
    { label, helperText, error, options, placeholder, className, id, ...props },
    ref,
  ) => {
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
  },
);
SelectInput.displayName = 'SelectInput';

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const inputId = id || props.name;
    return (
      <FormErrorWrapper error={error}>
        <label
          htmlFor={inputId}
          className={cn(
            'inline-flex items-start gap-3 cursor-pointer select-none text-sm text-text-gray',
            className,
          )}
        >
          <input
            ref={ref}
            id={inputId}
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border border-red/70 bg-content-box accent-red cursor-pointer shrink-0"
            {...props}
          />
          <span className="leading-5">{label}</span>
        </label>
      </FormErrorWrapper>
    );
  },
);
Checkbox.displayName = 'Checkbox';
