import type { ReactNode } from 'react';
import { cn } from '../../utils';

interface SectionBannerProps {
  title: string;
  as?: 'h1' | 'h2' | 'h3';
  align?: 'center' | 'left';
  action?: ReactNode;
  className?: string;
}

export function SectionBanner({
  title,
  as: Heading = 'h2',
  align = 'center',
  action,
  className,
}: SectionBannerProps) {
  const isLeftAligned = align === 'left' || Boolean(action);

  return (
    <div
      className={cn(
        'w-full rounded-2xl bg-box-red border border-box-red-outline px-6 py-5 flex items-center gap-4',
        isLeftAligned ? 'justify-between' : 'justify-center',
        className,
      )}
    >
      <Heading
        className={cn(
          'text-red font-semibold tracking-tight text-2xl sm:text-[28px] leading-8',
          !isLeftAligned && 'text-center',
        )}
      >
        {title}
      </Heading>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export default SectionBanner;
