import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import { useMapPackTierOptions } from '../../../hooks/map-packs/useMapPacks';
import type { IMapPackTier } from '../../../types/interfaces/map-pack.interface';

interface TierPickerProps {
  label: string;
  emptyLabel: string;
  value: IMapPackTier | null;
  onChange: (tier: IMapPackTier | null) => void;
  excludedId?: string;
  required?: boolean;
  emptyContent?: ReactNode;
}

export default function TierPicker({ label, emptyLabel, value, onChange, excludedId, required, emptyContent }: TierPickerProps) {
  const { t } = useTranslation();
  const id = useId();
  const query = useMapPackTierOptions();
  const options = query.data?.pages.flatMap((page) => page.content.map(({ tier }) => tier))
    .filter((tier) => tier.id !== excludedId) ?? [];
  if (value && !options.some((tier) => tier.id === value.id)) options.push(value);

  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-white">{label}</label>
      <div className="flex items-center gap-2">
        <select id={id} value={value?.id ?? ''} required={required}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-box-outline bg-content-box px-3 text-sm text-white"
          onChange={(event) => onChange(options.find((tier) => tier.id === event.target.value) ?? null)}>
          <option value="">{query.isLoading ? t('common.loading') : emptyLabel}</option>
          {options.map((tier) => <option key={tier.id} value={tier.id}>{tier.name}</option>)}
        </select>
        {query.hasNextPage && (
          <Button type="button" variant="outline" size="sm" isLoading={query.isFetchingNextPage}
            onClick={() => void query.fetchNextPage()}>{t('mapPacks.tiers.more')}</Button>
        )}
      </div>
      {query.isError && (
        <button type="button" className="mt-1 text-sm text-red underline" onClick={() => void query.refetch()}>
          {t('mapPacks.tiers.retry')}
        </button>
      )}
      {query.isSuccess && options.length === 0 && !query.hasNextPage && emptyContent}
    </div>
  );
}
