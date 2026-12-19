import { Globe } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createAlphaSortCriteria,
  SelectInput,
} from '../../../components/form-inputs';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { BulgarianRegion, type IRegion } from '../../../types';
import { getRegionDisplayName } from '../../../utils';

interface RegionDropdownProps {
  regions: IRegion[];
  selectedRegion: BulgarianRegion | null;
  onChange: (region: BulgarianRegion | null) => void;
}

export function RegionDropdown({
  regions,
  selectedRegion,
  onChange,
}: RegionDropdownProps) {
  const { t, i18n } = useTranslation();
  const sortCriteria = useMemo(() => createAlphaSortCriteria<IRegion | null>(t), [t]);

  const options = useMemo(
    () => [
      {
        value: '',
        label: t('leaderboard.allBulgaria'),
        searchText: 'all bulgaria всички българия',
        meta: null as IRegion | null,
      },
      ...regions.map((region) => ({
        value: region.code,
        label: getRegionDisplayName(region, i18n.language),
        searchText: `${region.name} ${region.nameBg ?? ''} ${region.code}`,
        meta: region as IRegion | null,
      })),
    ],
    [regions, i18n.language, t],
  );

  return (
    <SelectInput<IRegion | null>
      ariaLabel={t('leaderboard.selectRegion')}
      value={selectedRegion ?? ''}
      onValueChange={(val) => onChange(val ? (val as BulgarianRegion) : null)}
      placeholder={t('leaderboard.allBulgaria')}
      size="lg"
      isClearable={Boolean(selectedRegion)}
      sortCriteria={sortCriteria}
      options={options}
      formatOptionLabel={(option) => (
        <span className="flex items-center gap-2.5 min-w-0">
          {option.meta ? (
            <RegionFlag region={option.meta} size="sm" />
          ) : (
            <Globe size={15} className="text-text-gray shrink-0" />
          )}
          <span className="truncate">{option.label}</span>
        </span>
      )}
    />
  );
}

export default RegionDropdown;
