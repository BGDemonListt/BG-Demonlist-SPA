import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils';

export type CardVariant = 'box' | 'content' | 'highlight' | 'red';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  box: 'bg-box border-2 border-box-outline',
  content: 'bg-content-box border border-box-outline',
  highlight: 'bg-highlight-box border border-box-outline',
  red: 'bg-box-red border border-box-red-outline',
};

export function Card({
  variant = 'box',
  className,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn('rounded-2xl', VARIANT_CLASSES[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
