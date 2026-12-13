import type { Ref, TextareaHTMLAttributes } from 'react';
import { cn } from '../../utils';
import FormErrorWrapper from '../form-error-wrapper/FormErrorWrapper';
import { BASE_INPUT_CLASSES } from './baseInputClasses';

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
  ref?: Ref<HTMLTextAreaElement>;
}

export function TextArea({
  label,
  helperText,
  error,
  className,
  id,
  rows = 4,
  ref,
  ...props
}: TextAreaProps) {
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
}

export default TextArea;
