import { Check } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import TextInput from '../../../../components/form-inputs/TextInput';
import { useMutateMapPackTier } from '../../../../hooks/map-packs/useMapPacks';
import type { IMapPackTier } from '../../../../types/interfaces/map-pack.interface';
import { extractApiErrorMessage } from '../../../../utils';
import TierBadge from '../../../map-packs/components/TierBadge';

const SWATCHES = ['#FB7185', '#FDBA74', '#FDE047', '#86EFAC', '#67E8F9', '#93C5FD', '#C4B5FD', '#F9A8D4'];
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export default function MapPackTierForm({ tier, onClose }: { tier?: IMapPackTier; onClose: () => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState(tier?.name ?? '');
  const [color, setColor] = useState(tier?.color ?? SWATCHES[0]);
  const [error, setError] = useState('');
  const save = useMutateMapPackTier();
  const safeColor = HEX_COLOR.test(color) ? color : SWATCHES[0];

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !HEX_COLOR.test(color)) {
      setError(t(!name.trim() ? 'mapPacks.tiers.nameRequired' : 'mapPacks.admin.invalidColor'));
      return;
    }
    try {
      setError('');
      await save.mutateAsync({ action: 'save', id: tier?.id, request: { name: name.trim(), color } });
      onClose();
    } catch (failure) {
      setError(extractApiErrorMessage(failure));
    }
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
      <TextInput name="tierName" label={t('mapPacks.tiers.name')} value={name}
        onChange={(event) => setName(event.target.value)} maxLength={100} />
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextInput name="tierColor" label={t('mapPacks.admin.color')} value={color}
            onChange={(event) => setColor(event.target.value)} maxLength={7} />
        </div>
        <input type="color" value={safeColor} onChange={(event) => setColor(event.target.value)}
          aria-label={t('mapPacks.admin.pickColor')}
          className="h-11 w-12 shrink-0 cursor-pointer rounded-lg border border-box-outline bg-content-box p-1" />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t('mapPacks.admin.swatches')}>
        {SWATCHES.map((swatch) => (
          <button type="button" key={swatch} aria-label={swatch}
            aria-pressed={safeColor.toUpperCase() === swatch} onClick={() => setColor(swatch)}
            style={{ backgroundColor: swatch }}
            className="grid size-7 cursor-pointer place-items-center rounded-full text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-safe:transition-transform motion-safe:hover:scale-110">
            {safeColor.toUpperCase() === swatch && <Check size={14} aria-hidden="true" />}
          </button>
        ))}
      </div>
      <div>
        <TierBadge tier={{ id: tier?.id ?? '', name: name.trim() || t('mapPacks.tiers.label'), color: safeColor, position: 0 }} />
      </div>
      {error && <p role="alert" className="text-sm text-red">{error}</p>}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>{t('settings.cancel')}</Button>
        <Button type="submit" variant="primary" size="sm" isLoading={save.isPending}>{t('settings.save')}</Button>
      </div>
    </form>
  );
}
