import type { ReactNode } from 'react';
import { cn } from '../../utils';

interface FormErrorWrapperProps {
  error?: string;
  children: ReactNode;
  className?: string;
}

export function FormErrorWrapper({
  error,
  children,
  className,
}: FormErrorWrapperProps) {
  return (
    <div className={cn('w-full', className)}>
      {children}
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-red">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormErrorWrapper;
