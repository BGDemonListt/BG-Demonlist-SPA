import { Award, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import Card from '../../../components/card/Card';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import {
  buildPlayerProfileRoute,
  RoutePage,
  type IDemonDetails,
} from '../../../types';
import { cn, formatRelativeTime } from '../../../utils';

interface LevelVictorsTableProps {
  demon: IDemonDetails;
}

export function LevelVictorsTable({ demon }: LevelVictorsTableProps) {
  const { t, i18n } = useTranslation();
  const victors = demon.victors ?? [];

  return (
    <section className="flex flex-col gap-5">
      <SectionBanner
        title={t('levelDetail.records.sectionTitle')}
        as="h2"
        align="left"
        action={
          <Link
            to={`${RoutePage.SUBMIT_RECORD}?demonId=${encodeURIComponent(demon.id)}`}
            className={getButtonClasses('primary')}
          >
            {t('nav.submitRecord')}
          </Link>
        }
      />

      <Card variant="box" className="p-4 sm:p-7 flex flex-col gap-3">
        {victors.length === 0 ? (
          <div className="py-10 text-center flex flex-col items-center gap-3">
            <p className="text-base font-semibold text-white">
              {t('levelDetail.records.emptyTitle')}
            </p>
            <p className="text-sm text-text-gray max-w-md">
              {t('levelDetail.records.emptyDescription')}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Column Header */}
            <div className="hidden md:grid grid-cols-[90px_1fr_220px_140px] gap-4 px-5 pb-1 text-sm font-light text-text-gray">
              <span>{t('levelDetail.records.colRecord')}</span>
              <span>{t('levelDetail.records.colPlayer')}</span>
              <span>{t('levelDetail.records.colCompleted')}</span>
              <span className="text-right">
                {t('levelDetail.records.colVideo')}
              </span>
            </div>

            {/* Victor Rows */}
            <div className="flex flex-col gap-2.5">
              {victors.map((victor, index) => {
                const rank = index + 1;
                const isFirst = rank === 1;
                const relativeTime = formatRelativeTime(
                  victor.completedAt,
                  i18n.language,
                );

                return (
                  <div
                    key={victor.id}
                    className={cn(
                      'rounded-xl bg-content-box border px-4 sm:px-5 py-3 grid grid-cols-1 md:grid-cols-[90px_1fr_220px_140px] gap-2.5 md:gap-4 items-center transition-colors',
                      isFirst
                        ? 'border-red bg-box-red/40'
                        : 'border-box-outline/40 hover:border-box-outline',
                    )}
                  >
                    {/* Rank */}
                    <div className="flex items-center justify-between md:justify-start gap-2">
                      <span
                        className={cn(
                          'text-sm font-semibold',
                          isFirst ? 'text-red' : 'text-white',
                        )}
                      >
                        #{rank}
                      </span>
                      <span className="md:hidden text-xs text-text-gray">
                        {relativeTime}
                      </span>
                    </div>

                    {/* Player + Region Flag + Badges */}
                    <div className="flex items-center gap-3 min-w-0">
                      <RegionFlag region={victor.player.region} size="sm" />
                      <Link
                        to={buildPlayerProfileRoute(victor.player.id)}
                        className="text-sm sm:text-base font-medium text-white underline underline-offset-4 decoration-box-outline hover:text-red hover:decoration-red transition-colors truncate"
                      >
                        {victor.player.name}
                      </Link>
                      {victor.player.badges && victor.player.badges.length > 0 && (
                        <div className="flex items-center gap-1 shrink-0">
                          {victor.player.badges.slice(0, 2).map((badge) => (
                            <span
                              key={badge.id}
                              title={badge.name}
                              style={{ color: badge.color }}
                              className="inline-flex items-center justify-center"
                            >
                              <Award size={15} />
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Completed Ago */}
                    <span className="hidden md:inline text-sm font-light text-white/90">
                      {relativeTime}
                    </span>

                    {/* YouTube Proof Link */}
                    <div className="flex md:justify-end">
                      <a
                        href={victor.youtubeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue hover:underline"
                      >
                        <span>Youtube</span>
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Card>
    </section>
  );
}

export default LevelVictorsTable;
