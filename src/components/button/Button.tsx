import type { ButtonHTMLAttributes, ReactNode } from 'react';
import Spinner from '../spinner/Spinner';
import {
  getButtonClasses,
  type ButtonSize,
  type ButtonVariant,
} from './buttonStyles';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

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
      className={getButtonClasses(variant, size, className)}
      {...props}
    >
      {isLoading ? <Spinner size="sm" /> : leftIcon}
      <span className="inline-flex items-center gap-2">{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
}

export default Button;
