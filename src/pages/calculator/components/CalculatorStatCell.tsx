import type { ReactNode } from 'react';
import { cn } from '../../../utils';

interface CalculatorStatCellProps {
  label: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function CalculatorStatCell({
  label,
  children,
  footer,
  className,
}: CalculatorStatCellProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-1.5 min-w-0',
        className,
      )}
    >
      <span className="text-xs sm:text-sm font-light text-white/90">
        {label}
      </span>
      {children}
      {footer}
    </div>
  );
}

export default CalculatorStatCell;
