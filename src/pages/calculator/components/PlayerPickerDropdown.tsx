import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  SelectInput,
  type SelectSortCriterion,
} from '../../../components/form-inputs';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import type { IPlayerSummary } from '../../../types';
import { formatPoints } from '../../../utils';

interface PlayerPickerDropdownProps {
  players: IPlayerSummary[];
  isLoading: boolean;
  selectedPlayerId: string | null;
  selectedPlayerName: string | null;
  onSelectPlayer: (playerId: string) => void;
}

export function PlayerPickerDropdown({
  players,
  isLoading,
  selectedPlayerId,
  selectedPlayerName,
  onSelectPlayer,
}: PlayerPickerDropdownProps) {
  const { t } = useTranslation();

  const sortCriteria = useMemo<SelectSortCriterion<IPlayerSummary>[]>(
    () => [
      {
        key: 'rank-asc',
        label: t('common.selectSort.rankAsc'),
        compare: (a, b) =>
          (a.meta?.position ?? Number.MAX_SAFE_INTEGER) -
            (b.meta?.position ?? Number.MAX_SAFE_INTEGER) ||
          (a.meta?.name ?? a.label).localeCompare(b.meta?.name ?? b.label),
      },
      {
        key: 'points-desc',
        label: t('common.selectSort.pointsDesc'),
        compare: (a, b) => (b.meta?.points ?? 0) - (a.meta?.points ?? 0),
      },
      {
        key: 'az',
        label: t('common.selectSort.nameAsc'),
        compare: (a, b) =>
          (a.meta?.name ?? a.label).localeCompare(b.meta?.name ?? b.label),
      },
      {
        key: 'za',
        label: t('common.selectSort.nameDesc'),
        compare: (a, b) =>
          (b.meta?.name ?? b.label).localeCompare(a.meta?.name ?? a.label),
      },
    ],
    [t],
  );

  const options = useMemo(
    () =>
      players.map((p) => ({
        value: p.id,
        label: p.name,
        searchText: `${p.name} ${p.position ? `#${p.position}` : ''}`,
        meta: p,
      })),
    [players],
  );

  return (
    <div className="min-w-[230px] sm:min-w-[260px]">
      <SelectInput<IPlayerSummary>
        ariaLabel={t('calculator.profileBar.loadPlayerPlaceholder')}
        value={selectedPlayerId ?? ''}
        onValueChange={(id) => {
          if (id) onSelectPlayer(id);
        }}
        isLoading={isLoading}
        size="sm"
        placeholder={
          selectedPlayerName ?? t('calculator.profileBar.loadPlayerPlaceholder')
        }
        noOptionsMessage={t('calculator.profileBar.noPlayersFound')}
        sortCriteria={sortCriteria}
        options={options}
        formatOptionLabel={(option) => {
          const player = option.meta;
          if (!player) return option.label;
          return (
            <div className="flex items-center justify-between gap-2.5 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-red font-semibold w-7 shrink-0 tabular-nums">
                  {player.position !== null ? `#${player.position}` : '—'}
                </span>
                <RegionFlag region={player.region} size="sm" />
                <span className="truncate">{player.name}</span>
              </div>
              <span className="text-text-gray shrink-0 tabular-nums">
                {formatPoints(player.points)}
              </span>
            </div>
          );
        }}
      />
    </div>
  );
}

export default PlayerPickerDropdown;
