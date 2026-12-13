import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '../../utils';
import FormErrorWrapper from '../form-error-wrapper/FormErrorWrapper';
import { BASE_INPUT_CLASSES } from './baseInputClasses';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function TextInput({
  label,
  helperText,
  error,
  leftIcon,
  className,
  id,
  ref,
  ...props
}: TextInputProps) {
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
}

export default TextInput;
