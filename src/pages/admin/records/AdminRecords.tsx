import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SearchInput from '../../../components/search-input/SearchInput';
import Skeleton from '../../../components/skeleton/Skeleton';
import { useDeleteRecord } from '../../../hooks/records/useDeleteRecord';
import { useFetchAdminRecords } from '../../../hooks/records/useFetchAdminRecords';
import { useUpdateRecord } from '../../../hooks/records/useUpdateRecord';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RecordSubmissionStatus, type IRecordSubmission } from '../../../types';
import { cn, extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AddAcceptedRecordModal from './components/AddAcceptedRecordModal';
import AdminRecordRow from './components/AdminRecordRow';

const STATUS_FILTERS: (RecordSubmissionStatus | null)[] = [
  null,
  RecordSubmissionStatus.PENDING,
  RecordSubmissionStatus.ACCEPTED,
  RecordSubmissionStatus.REJECTED,
];

export function AdminRecords() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [status, setStatus] = useState<RecordSubmissionStatus | null>(
    RecordSubmissionStatus.PENDING,
  );
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useFetchAdminRecords({
    status,
    search,
    page,
  });
  const updateRecord = useUpdateRecord();
  const deleteRecord = useDeleteRecord();

  const handleSetStatus = async (
    record: IRecordSubmission,
    nextStatus: RecordSubmissionStatus,
  ) => {
    try {
      await updateRecord.mutateAsync({
        id: record.id,
        playerId: record.holder.id,
        demonId: record.demon.id,
        progress: record.progress,
        youtubeUrl: record.youtubeUrl,
        rawFootageUrl: record.rawFootageUrl ?? '',
        description: record.description ?? '',
        status: nextStatus,
      });
      emitToast(t('admin.records.updatedToast'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteRecord.mutateAsync(id);
      emitToast(t('admin.records.deletedToast'), 'info');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const records = data?.content ?? [];
  const isBusy = updateRecord.isPending || deleteRecord.isPending;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter ?? 'ALL'}
              type="button"
              onClick={() => {
                setStatus(filter);
                setPage(1);
              }}
              className={cn(
                'h-10 px-4 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
                status === filter
                  ? 'bg-box-red border-red text-white'
                  : 'bg-box border-box-outline text-text-gray hover:text-white',
              )}
            >
              {filter
                ? t(`settings.recordStatus.${filter.toLowerCase()}`)
                : t('admin.filters.all')}
            </button>
          ))}
        </div>

        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<Plus size={15} />}
          onClick={() => setAddModalOpen(true)}
        >
          {t('admin.records.addAcceptedButton')}
        </Button>
      </div>

      <SearchInput
        value={search}
        onChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onClear={() => {
          setSearch('');
          setPage(1);
        }}
        placeholder={t('admin.records.searchPlaceholder')}
        clearAriaLabel={t('leaderboard.clearSearch')}
      />

      <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-4">
        {isError ? (
          <QueryError onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[88px] w-full rounded-xl" />
            ))}
          </div>
        ) : records.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-gray">
            {t('admin.records.empty')}
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {records.map((rec) => (
              <AdminRecordRow
                key={rec.id}
                record={rec}
                isBusy={isBusy}
                onApprove={() =>
                  void handleSetStatus(rec, RecordSubmissionStatus.ACCEPTED)
                }
                onReject={() =>
                  void handleSetStatus(rec, RecordSubmissionStatus.REJECTED)
                }
                onDelete={() => void handleDelete(rec.id)}
              />
            ))}
          </div>
        )}

        <Pagination
          currentPage={page}
          totalPages={data?.totalPages ?? 1}
          onPageChange={setPage}
        />
      </Card>

      <AddAcceptedRecordModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
      />
    </div>
  );
}

export default AdminRecords;
