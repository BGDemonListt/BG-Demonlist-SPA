import { Check, ExternalLink, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../../components/button/Button';
import {
  buildLevelDetailRoute,
  buildPlayerProfileRoute,
  RecordSubmissionStatus,
  type IRecordSubmission,
} from '../../../../types';
import { cn } from '../../../../utils';

interface AdminRecordRowProps {
  record: IRecordSubmission;
  isBusy: boolean;
  onApprove: () => void;
  onReject: () => void;
  onDelete: () => void;
}

const STATUS_BADGE: Record<RecordSubmissionStatus, string> = {
  [RecordSubmissionStatus.PENDING]:
    'bg-[#2b2209] border-[#8c6b14]/70 text-[#eab308]',
  [RecordSubmissionStatus.ACCEPTED]:
    'bg-[#0b2912] border-[#196127]/80 text-[#2ecc71]',
  [RecordSubmissionStatus.REJECTED]: 'bg-[#2a0b10] border-red/50 text-red',
};

export function AdminRecordRow({
  record,
  isBusy,
  onApprove,
  onReject,
  onDelete,
}: AdminRecordRowProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl bg-content-box border border-box-outline/80 px-4 sm:px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              'px-2.5 py-0.5 rounded-full border text-xs font-semibold',
              STATUS_BADGE[record.status],
            )}
          >
            {t(`settings.recordStatus.${record.status.toLowerCase()}`)}
          </span>
          <Link
            to={buildLevelDetailRoute(record.demon.levelId)}
            className="text-sm sm:text-base font-semibold text-white hover:text-red transition-colors truncate"
          >
            {record.demon.levelTitle}
          </Link>
          <span className="text-xs font-bold text-red">{record.progress}%</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-gray">
          <Link
            to={buildPlayerProfileRoute(record.holder.id)}
            className="text-white/90 hover:text-red underline decoration-dotted underline-offset-4"
          >
            {record.holder.name}
          </Link>

          <a
            href={record.youtubeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-blue hover:underline"
          >
            <span>{t('admin.records.videoLink')}</span>
            <ExternalLink size={12} />
          </a>

          {record.rawFootageUrl && (
            <a
              href={record.rawFootageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-blue hover:underline"
            >
              <span>{t('admin.records.rawLink')}</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>

        {record.description && (
          <p className="text-xs text-text-gray leading-relaxed break-words">
            {record.description}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {record.status !== RecordSubmissionStatus.ACCEPTED && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            leftIcon={<Check size={14} />}
            onClick={onApprove}
            className="border-[#196127] text-[#2ecc71] hover:bg-[#0b2912] hover:text-[#2ecc71]"
          >
            {t('admin.actions.approve')}
          </Button>
        )}

        {record.status !== RecordSubmissionStatus.REJECTED && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            leftIcon={<X size={14} />}
            onClick={onReject}
          >
            {t('admin.actions.reject')}
          </Button>
        )}

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isBusy}
          aria-label={t('admin.actions.delete')}
          onClick={onDelete}
          className="text-text-gray hover:text-red"
        >
          <Trash2 size={15} />
        </Button>
      </div>
    </div>
  );
}

export default AdminRecordRow;
