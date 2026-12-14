import type { ReactNode } from 'react';
import { cn } from '../../../utils';
import type { DeltaTone } from '../types/calculator.types';

interface StatDeltaBadgeProps {
  tone: DeltaTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<DeltaTone, string> = {
  positive:
    'bg-status-accepted-bg border-status-accepted-border text-status-accepted-text',
  negative:
    'bg-status-rejected-bg border-status-rejected-border text-status-rejected-text',
  neutral: 'bg-content-box border-box-outline text-text-gray',
};

export function StatDeltaBadge({
  tone,
  children,
  className,
}: StatDeltaBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full border',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export default StatDeltaBadge;
