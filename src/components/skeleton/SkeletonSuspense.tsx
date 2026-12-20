import { Suspense, useLayoutEffect, useState, type PropsWithChildren, type ReactNode } from 'react';
import SkeletonHandoff from './SkeletonHandoff';

function Pending({ onChange }: { onChange: (pending: boolean) => void }) {
  useLayoutEffect(() => {
    onChange(true);
    return () => onChange(false);
  }, [onChange]);
  return null;
}

export default function SkeletonSuspense({ fallback, children }: PropsWithChildren<{ fallback: ReactNode }>) {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <SkeletonHandoff fallback={fallback} isLoading={isLoading}>
      <Suspense fallback={<Pending onChange={setIsLoading} />}>
        {children}
      </Suspense>
    </SkeletonHandoff>
  );
}
