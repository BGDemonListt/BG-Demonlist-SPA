import { Check, SendHorizontal, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  buildLevelDetailRoute,
  RecordSubmissionStatus,
  type IRecordSubmission,
} from '../../../types';
import { cn } from '../../../utils';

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

interface RecordStatusRowProps {
  record: IRecordSubmission;
  displayNumber: number;
}

export function RecordStatusRow({
  record,
  displayNumber,
}: RecordStatusRowProps) {
  const { t } = useTranslation();
  const style = STATUS_STYLES[record.status];

  return (
    <div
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
        {record.status === RecordSubmissionStatus.ACCEPTED && (
          <>
            <Check size={16} strokeWidth={2.5} />
            <span>{t('settings.recordStatus.accepted')}</span>
          </>
        )}
        {record.status === RecordSubmissionStatus.REJECTED && (
          <>
            <X size={16} strokeWidth={2.5} />
            <span>{t('settings.recordStatus.rejected')}</span>
          </>
        )}
        {record.status === RecordSubmissionStatus.PENDING && (
          <>
            <SendHorizontal size={15} />
            <span>{t('settings.recordStatus.pending')}</span>
          </>
        )}
      </div>
    </div>
  );
}

export default RecordStatusRow;
