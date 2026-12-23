import type { IMapPackTier } from '../../../types/interfaces/map-pack.interface';

export default function TierBadge({ tier }: { tier: IMapPackTier }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium text-white"
      style={{ borderColor: 'color-mix(in srgb, ' + tier.color + ' 45%, transparent)' }}>
      <span className="size-2 shrink-0 rounded-full" aria-hidden="true" style={{ backgroundColor: tier.color }} />
      <span className="truncate">{tier.name}</span>
    </span>
  );
}
