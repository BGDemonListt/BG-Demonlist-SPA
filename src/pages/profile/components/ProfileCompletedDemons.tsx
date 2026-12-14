import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import DemonBannerCard from '../../../components/demon-banner-card/DemonBannerCard';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import { LIST_TIER_RANGES } from '../../../constants';
import { ListTier, type IDemonSummary } from '../../../types';
import { cn } from '../../../utils';

interface ProfileCompletedDemonsProps {
  completedDemons: IDemonSummary[];
}

function getDemonTier(position: number): ListTier {
  if (position <= LIST_TIER_RANGES.MAIN.max) return ListTier.MAIN;
  if (position <= LIST_TIER_RANGES.EXTENDED.max) return ListTier.EXTENDED;
  return ListTier.BEGINNER;
}

export function ProfileCompletedDemons({
  completedDemons,
}: ProfileCompletedDemonsProps) {
  const { t } = useTranslation();

  const grouped = useMemo(() => {
    const sorted = [...completedDemons].sort((a, b) => a.position - b.position);
    return {
      [ListTier.MAIN]: sorted.filter(
        (d) => getDemonTier(d.position) === ListTier.MAIN,
      ),
      [ListTier.EXTENDED]: sorted.filter(
        (d) => getDemonTier(d.position) === ListTier.EXTENDED,
      ),
      [ListTier.BEGINNER]: sorted.filter(
        (d) => getDemonTier(d.position) === ListTier.BEGINNER,
      ),
    };
  }, [completedDemons]);

  const defaultTier =
    grouped[ListTier.MAIN].length > 0
      ? ListTier.MAIN
      : grouped[ListTier.EXTENDED].length > 0
        ? ListTier.EXTENDED
        : grouped[ListTier.BEGINNER].length > 0
          ? ListTier.BEGINNER
          : ListTier.MAIN;

  const [selectedTier, setSelectedTier] = useState<ListTier | null>(null);
  const activeTier = selectedTier ?? defaultTier;
  const visibleDemons = grouped[activeTier];

  const tabs: { tier: ListTier; label: string; count: number }[] = [
    {
      tier: ListTier.MAIN,
      label: t('demonList.tiers.main'),
      count: grouped[ListTier.MAIN].length,
    },
    {
      tier: ListTier.EXTENDED,
      label: t('demonList.tiers.extended'),
      count: grouped[ListTier.EXTENDED].length,
    },
    {
      tier: ListTier.BEGINNER,
      label: t('demonList.tiers.beginner'),
      count: grouped[ListTier.BEGINNER].length,
    },
  ];

  return (
    <section className="flex flex-col gap-4">
      <SectionBanner title={t('profile.completedTitle')} as="h2" />

      {/* Tier Count Filter Tabs matching Figma */}
      <div
        role="tablist"
        aria-label={t('demonList.tiers.ariaLabel')}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3.5"
      >
        {tabs.map((tab) => {
          const isActive = activeTier === tab.tier;
          return (
            <button
              key={tab.tier}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedTier(tab.tier)}
              className={cn(
                'h-[52px] rounded-xl border-2 px-5 flex items-center justify-center gap-2.5 text-sm font-semibold transition-colors cursor-pointer',
                isActive
                  ? 'bg-box-red border-red text-white'
                  : 'bg-box border-box-outline text-text-gray hover:text-white hover:border-red/60',
              )}
            >
              <span className="text-red font-bold">{tab.count}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {visibleDemons.length === 0 ? (
        <Card
          variant="box"
          className="py-12 px-6 flex flex-col items-center text-center gap-2"
        >
          <p className="text-base font-semibold text-white">
            {t('profile.noCompletedInTier')}
          </p>
          <p className="text-sm text-text-gray">
            {t('profile.noCompletedInTierDescription')}
          </p>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {visibleDemons.map((demon) => (
            <DemonBannerCard key={demon.id} demon={demon} />
          ))}
        </div>
      )}
    </section>
  );
}

export default ProfileCompletedDemons;
