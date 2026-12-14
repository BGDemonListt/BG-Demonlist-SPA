import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import Card from '../../../components/card/Card';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import { RoutePage, type IDemonDetails } from '../../../types';
import VictorRow from './VictorRow';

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
            <div className="hidden md:grid grid-cols-[90px_1fr_220px_140px] gap-4 px-5 pb-1 text-sm font-light text-text-gray">
              <span>{t('levelDetail.records.colRecord')}</span>
              <span>{t('levelDetail.records.colPlayer')}</span>
              <span>{t('levelDetail.records.colCompleted')}</span>
              <span className="text-right">
                {t('levelDetail.records.colVideo')}
              </span>
            </div>

            <div className="flex flex-col gap-2.5">
              {victors.map((victor, index) => (
                <VictorRow
                  key={victor.id}
                  victor={victor}
                  rank={index + 1}
                  language={i18n.language}
                />
              ))}
            </div>
          </>
        )}
      </Card>
    </section>
  );
}

export default LevelVictorsTable;
