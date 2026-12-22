import { Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import type { IDemonSummary } from '../../../types';
import { formatPoints } from '../../../utils';
import PanelSearchInput from './PanelSearchInput';
import SimulatedDemonRow from './SimulatedDemonRow';

interface SimulatedDemonsPanelProps {
  demons: IDemonSummary[];
  addedIds: Set<string>;
  removedCount: number;
  baselineOffset: number;
  mapPackBonusPoints: number;
  hasLoadedProfile: boolean;
  onRemoveDemon: (demonId: string) => void;
}

export function SimulatedDemonsPanel({
  demons,
  addedIds,
  removedCount,
  baselineOffset,
  mapPackBonusPoints,
  hasLoadedProfile,
  onRemoveDemon,
}: SimulatedDemonsPanelProps) {
  const { t } = useTranslation();
  const [filterQuery, setFilterQuery] = useState('');

  const sortedDemons = useMemo(
    () => [...demons].sort((a, b) => a.position - b.position),
    [demons],
  );

  const filteredDemons = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return sortedDemons;
    return sortedDemons.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.creator.toLowerCase().includes(q) ||
        `#${d.position}`.includes(q),
    );
  }, [sortedDemons, filterQuery]);

  return (
    <Card variant="box" className="p-5 sm:p-6 flex flex-col gap-4 h-full">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg sm:text-xl font-semibold text-white">
            {t('calculator.simulated.title')}
          </h2>
          <span className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full bg-box-red border border-box-red-outline text-red text-xs font-bold tabular-nums">
            {demons.length}
          </span>
        </div>

        {hasLoadedProfile && removedCount > 0 && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-status-rejected-bg border border-status-rejected-border text-status-rejected-text">
            {t('calculator.simulated.removedNotice', { count: removedCount })}
          </span>
        )}
      </div>

      {baselineOffset > 0.01 && (
        <div className="rounded-xl bg-content-box border border-box-outline px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-text-gray">
          <Info size={15} className="text-red shrink-0 mt-0.5" />
          <span>
            {t('calculator.simulated.mockBaselineNote', {
              points: formatPoints(baselineOffset),
            })}
          </span>
        </div>
      )}

      {mapPackBonusPoints > 0 && (
        <p className="rounded-xl border border-box-outline bg-content-box px-3.5 py-2.5 text-sm text-green-300">
          {t('mapPacks.simulatedBonus', { points: formatPoints(mapPackBonusPoints) })}
        </p>
      )}

      {demons.length > 0 && (
        <PanelSearchInput
          value={filterQuery}
          onChange={setFilterQuery}
          placeholder={t('calculator.simulated.filterPlaceholder')}
          clearLabel={t('calculator.catalog.clearSearch')}
        />
      )}

      {demons.length === 0 ? (
        <div className="flex-1 min-h-[320px] rounded-xl bg-content-box border border-dashed border-box-outline px-6 py-12 flex flex-col items-center justify-center text-center gap-2.5">
          <p className="text-base font-semibold text-white">
            {t('calculator.simulated.emptyTitle')}
          </p>
          <p className="text-sm text-text-gray max-w-sm">
            {t('calculator.simulated.emptyDescription')}
          </p>
        </div>
      ) : filteredDemons.length === 0 ? (
        <div className="flex-1 min-h-[240px] rounded-xl bg-content-box border border-box-outline px-6 py-10 flex items-center justify-center text-center">
          <p className="text-sm text-text-gray">
            {t('calculator.simulated.emptyFilterDescription')}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 max-h-[540px] overflow-y-auto pr-1">
          {filteredDemons.map((demon) => (
            <SimulatedDemonRow
              key={demon.id}
              demon={demon}
              isNewlyAdded={hasLoadedProfile && addedIds.has(demon.id)}
              onRemove={onRemoveDemon}
            />
          ))}
        </div>
      )}
    </Card>
  );
}

export default SimulatedDemonsPanel;
