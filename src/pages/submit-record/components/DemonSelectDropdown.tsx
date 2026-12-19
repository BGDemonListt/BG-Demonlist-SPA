import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createRankedSortCriteria,
  SelectInput,
} from '../../../components/form-inputs';
import type { IDemonOption } from '../../../types';

interface DemonSelectDropdownProps {
  demons: IDemonOption[];
  value: string;
  onChange: (demonId: string) => void;
  error?: string;
  isLoading?: boolean;
}

export function DemonSelectDropdown({
  demons,
  value,
  onChange,
  error,
  isLoading = false,
}: DemonSelectDropdownProps) {
  const { t } = useTranslation();

  const sortCriteria = useMemo(
    () =>
      createRankedSortCriteria<IDemonOption>(
        t,
        (meta) => meta?.position,
        (opt) => opt.meta?.name ?? opt.label,
      ),
    [t],
  );

  const options = useMemo(
    () =>
      demons.map((d) => ({
        value: d.id,
        label: `#${d.position} ${d.name}`,
        searchText: `${d.name} ${d.levelId} #${d.position}`,
        meta: d,
      })),
    [demons],
  );

  return (
    <SelectInput<IDemonOption>
      ariaLabel={t('submitRecord.levelLabel')}
      value={value}
      onValueChange={onChange}
      error={error}
      isLoading={isLoading}
      disabled={isLoading}
      size="lg"
      isClearable
      placeholder={
        isLoading
          ? t('submitRecord.loadingDemons')
          : t('submitRecord.selectDemonPlaceholder')
      }
      noOptionsMessage={t('submitRecord.noDemonsMatch')}
      sortCriteria={sortCriteria}
      options={options}
      formatOptionLabel={(option) => (
        <span className="flex items-center gap-2.5 min-w-0">
          <span className="text-red font-semibold shrink-0 tabular-nums">
            #{option.meta?.position}
          </span>
          <span className="font-medium truncate">{option.meta?.name ?? option.label}</span>
          {option.meta?.levelId && (
            <span className="ml-auto text-xs text-text-gray shrink-0 tabular-nums">
              {option.meta.levelId}
            </span>
          )}
        </span>
      )}
    />
  );
}

export default DemonSelectDropdown;
