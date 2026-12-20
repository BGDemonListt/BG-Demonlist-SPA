import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import Checkbox from '../../../components/form-inputs/Checkbox';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import SkeletonRows from '../../../components/skeleton/SkeletonRows';
import type { IDemonSummary } from '../../../types';
import type { TierFilter } from '../types/calculator.types';
import { getDemonTier } from '../utils/demonTiers';
import CatalogDemonRow from './CatalogDemonRow';
import CatalogTierTabs from './CatalogTierTabs';
import PanelSearchInput from './PanelSearchInput';

interface DemonCatalogPanelProps {
  allDemons: IDemonSummary[];
  isLoading: boolean;
  isError: boolean;
  simulatedIds: Set<string>;
  removedFromLoadedIds: Set<string>;
  onToggleDemon: (demon: IDemonSummary) => void;
}

export function DemonCatalogPanel({
  allDemons,
  isLoading,
  isError,
  simulatedIds,
  removedFromLoadedIds,
  onToggleDemon,
}: DemonCatalogPanelProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');
  const [hideAdded, setHideAdded] = useState(false);

  const filteredDemons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const normalizedRankQuery = q.startsWith('#') ? q.slice(1) : q;

    return allDemons.filter((demon) => {
      if (hideAdded && simulatedIds.has(demon.id)) return false;
      if (tierFilter !== 'all' && getDemonTier(demon.position) !== tierFilter) {
        return false;
      }

      if (q) {
        const matchesName = demon.name.toLowerCase().includes(q);
        const matchesCreator = demon.creator.toLowerCase().includes(q);
        const matchesRank =
          normalizedRankQuery.length > 0 &&
          String(demon.position) === normalizedRankQuery;
        if (!matchesName && !matchesCreator && !matchesRank) return false;
      }

      return true;
    });
  }, [allDemons, searchQuery, tierFilter, hideAdded, simulatedIds]);

  return (
    <Card variant="box" className="p-5 sm:p-6 flex flex-col gap-4 h-full">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg sm:text-xl font-semibold text-white">
          {t('calculator.catalog.title')}
        </h2>

        <Checkbox
          label={t('calculator.catalog.hideAdded')}
          checked={hideAdded}
          onChange={(e) => setHideAdded(e.target.checked)}
        />
      </div>

      <div className="flex flex-col gap-3">
        <PanelSearchInput
          role="searchbox"
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={t('calculator.catalog.searchPlaceholder')}
          clearLabel={t('calculator.catalog.clearSearch')}
        />
        <CatalogTierTabs activeTier={tierFilter} onChange={setTierFilter} />
      </div>

      <SkeletonHandoff isLoading={isLoading} fallback={<SkeletonRows count={8} className="flex flex-col gap-2.5 h-[540px] overflow-hidden" rowClassName="min-h-[60px]" />}>
        {isError ? (
          <div className="flex-1 min-h-[240px] rounded-xl bg-content-box border border-box-outline px-6 py-10 flex items-center justify-center text-center">
            <p className="text-sm text-status-rejected-text">
              {t('calculator.catalog.loadingError')}
            </p>
          </div>
        ) : filteredDemons.length === 0 ? (
          <div className="flex-1 min-h-[240px] rounded-xl bg-content-box border border-box-outline px-6 py-10 flex flex-col items-center justify-center text-center gap-2">
            <p className="text-base font-semibold text-white">
              {t('calculator.catalog.emptyTitle')}
            </p>
            <p className="text-sm text-text-gray max-w-xs">
              {t('calculator.catalog.emptyDescription')}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5 max-h-[540px] overflow-y-auto pr-1">
            {filteredDemons.map((demon) => {
              const isAdded = simulatedIds.has(demon.id);
              return (
                <CatalogDemonRow
                  key={demon.id}
                  demon={demon}
                  isAdded={isAdded}
                  wasRemovedFromLoaded={
                    !isAdded && removedFromLoadedIds.has(demon.id)
                  }
                  onToggle={onToggleDemon}
                />
              );
            })}
          </div>
        )}
      </SkeletonHandoff>
    </Card>
  );
}

export default DemonCatalogPanel;
