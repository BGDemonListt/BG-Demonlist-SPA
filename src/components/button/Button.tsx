import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils';
import Spinner from '../spinner/Spinner';

export type ButtonVariant = 'primary' | 'outline' | 'surface' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-red text-white hover:bg-red-hover border border-transparent shadow-sm',
  outline:
    'bg-transparent text-red border border-red hover:bg-red/10',
  surface:
    'bg-box text-white border border-box-outline hover:bg-highlight-box hover:border-red/60',
  ghost:
    'bg-transparent text-text-gray hover:text-white hover:bg-highlight-box border border-transparent',
  danger:
    'bg-status-rejected-bg text-status-rejected-text border border-status-rejected-border hover:bg-red hover:text-white',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 py-1.5 text-xs gap-1.5',
  md: 'px-[30px] py-[10px] text-sm gap-2',
  lg: 'px-9 py-3 text-base gap-2.5',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold leading-5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {isLoading ? <Spinner size="sm" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
}

export default Button;
