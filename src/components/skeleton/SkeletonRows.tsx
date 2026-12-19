import Skeleton from './Skeleton';

interface SkeletonRowsProps {
  count: number;
  rowClassName: string;
  className: string;
}

export default function SkeletonRows({ count, rowClassName, className }: SkeletonRowsProps) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className={rowClassName} />
      ))}
    </div>
  );
}
