import { useState } from 'react';
import type { IRegion } from '../../types';
import { cn, resolveRegionFlagUrl } from '../../utils';

interface RegionFlagProps {
  region?: IRegion | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-6 h-4',
  md: 'w-8 h-5',
  lg: 'w-14 h-9',
};

export function RegionFlag({
  region,
  size = 'md',
  className,
}: RegionFlagProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const flagUrl = resolveRegionFlagUrl(region?.flagPath);
  const hasError = Boolean(flagUrl && failedUrl === flagUrl);

  if (!region || !flagUrl || hasError) {
    return (
      <span
        title={region?.name || 'Bulgaria'}
        className={cn(
          'inline-flex items-center justify-center rounded-xs bg-highlight-box border border-box-outline text-[10px] font-semibold text-text-gray shrink-0',
          SIZE_CLASSES[size],
          className,
        )}
      >
        BG
      </span>
    );
  }

  return (
    <img
      src={flagUrl}
      alt={region.name}
      title={region.name}
      loading="lazy"
      onError={() => setFailedUrl(flagUrl)}
      className={cn(
        'object-cover rounded-xs border border-box-outline/70 shrink-0',
        SIZE_CLASSES[size],
        className,
      )}
    />
  );
}

export default RegionFlag;
