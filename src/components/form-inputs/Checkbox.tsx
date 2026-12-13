import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '../../utils';
import FormErrorWrapper from '../form-error-wrapper/FormErrorWrapper';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  error?: string;
  ref?: Ref<HTMLInputElement>;
}

export function Checkbox({
  label,
  error,
  className,
  id,
  ref,
  ...props
}: CheckboxProps) {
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
}

export default Checkbox;
