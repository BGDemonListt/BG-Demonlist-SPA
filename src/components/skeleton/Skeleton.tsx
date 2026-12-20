import { cn } from '../../utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bgdl-skeleton motion-safe:animate-pulse rounded-xl bg-highlight-box/80 border border-box-outline/40',
        className,
      )}
    />
  );
}

export default Skeleton;
