import { Check, Plus, SendHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import Card from '../../../components/card/Card';
import SectionBanner from '../../../components/section-banner/SectionBanner';
import Skeleton from '../../../components/skeleton/Skeleton';
import {
  buildLevelDetailRoute,
  RecordSubmissionStatus,
  RoutePage,
  type IRecordSubmission,
} from '../../../types';
import { cn } from '../../../utils';

interface RecordStatusListProps {
  records: IRecordSubmission[];
  isLoading: boolean;
}

const STATUS_STYLES: Record<
  RecordSubmissionStatus,
  { container: string; title: string; subtitle: string; badge: string }
> = {
  [RecordSubmissionStatus.ACCEPTED]: {
    container: 'bg-[#0b2912] border-[#196127]/80 hover:border-[#22c55e]/70',
    title: 'text-[#2ecc71]',
    subtitle: 'text-[#2ecc71]/80 hover:text-[#2ecc71]',
    badge: 'text-[#2ecc71]',
  },
  [RecordSubmissionStatus.REJECTED]: {
    container: 'bg-[#2a0b10] border-red/45 hover:border-red/80',
    title: 'text-red',
    subtitle: 'text-red/80 hover:text-red',
    badge: 'text-red',
  },
  [RecordSubmissionStatus.PENDING]: {
    container: 'bg-[#2b2209] border-[#8c6b14]/70 hover:border-[#eab308]/70',
    title: 'text-[#d9a420]',
    subtitle: 'text-[#d9a420]/80 hover:text-[#f0c040]',
    badge: 'text-[#d9a420]',
  },
};

export function RecordStatusList({
  records,
  isLoading,
}: RecordStatusListProps) {
  const { t } = useTranslation();

  const renderStatusBadge = (status: RecordSubmissionStatus) => {
    switch (status) {
      case RecordSubmissionStatus.ACCEPTED:
        return (
          <>
            <Check size={16} strokeWidth={2.5} />
            <span>{t('settings.recordStatus.accepted')}</span>
          </>
        );
      case RecordSubmissionStatus.REJECTED:
        return (
          <>
            <X size={16} strokeWidth={2.5} />
            <span>{t('settings.recordStatus.rejected')}</span>
          </>
        );
      case RecordSubmissionStatus.PENDING:
        return (
          <>
            <SendHorizontal size={15} />
            <span>{t('settings.recordStatus.pending')}</span>
          </>
        );
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <SectionBanner title={t('settings.recordStatusTitle')} as="h2" />

      <Card variant="box" className="p-4 sm:p-6">
        {isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[68px] w-full rounded-xl" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <div className="py-12 px-4 flex flex-col items-center text-center gap-3.5">
            <p className="text-base font-semibold text-white">
              {t('settings.noRecordsTitle')}
            </p>
            <p className="text-sm text-text-gray max-w-sm">
              {t('settings.noRecordsDescription')}
            </p>
            <Link
              to={RoutePage.SUBMIT_RECORD}
              className={getButtonClasses('primary', 'sm', 'mt-1')}
            >
              <Plus size={15} />
              <span>{t('nav.submitRecord')}</span>
            </Link>
          </div>
        ) : (
          <div className="max-h-[460px] overflow-y-auto pr-1.5 flex flex-col gap-3">
            {records.map((record, index) => {
              const style = STATUS_STYLES[record.status];
              const displayNumber = record.recordNumber ?? records.length - index;

              return (
                <div
                  key={record.id}
                  className={cn(
                    'rounded-xl border px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4 transition-colors',
                    style.container,
                  )}
                >
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className={cn('text-sm font-semibold', style.title)}>
                      {t('settings.recordNumber', { number: displayNumber })}
                    </span>
                    <Link
                      to={buildLevelDetailRoute(record.demon.levelId)}
                      className={cn(
                        'text-xs font-medium truncate transition-colors',
                        style.subtitle,
                      )}
                    >
                      {record.demon.levelTitle}
                    </Link>
                  </div>

                  <div
                    className={cn(
                      'inline-flex items-center gap-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0',
                      style.badge,
                    )}
                  >
                    {renderStatusBadge(record.status)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </section>
  );
}

export default RecordStatusList;
