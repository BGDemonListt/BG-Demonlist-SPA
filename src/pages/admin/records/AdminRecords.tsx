import { ArrowDownUp, Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import ConfirmModal from '../../../components/confirm-modal/ConfirmModal';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SearchInput from '../../../components/search-input/SearchInput';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { AdminRowsSkeleton } from '../AdminSkeletons';
import { useDeleteRecord } from '../../../hooks/records/useDeleteRecord';
import { useFetchAdminRecords } from '../../../hooks/records/useFetchAdminRecords';
import { useUpdateRecord } from '../../../hooks/records/useUpdateRecord';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { RecordSubmissionStatus, type IRecordSubmission } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AdminFilterPills from '../components/AdminFilterPills';
import AddAcceptedRecordModal from './components/AddAcceptedRecordModal';
import AdminRecordRow from './components/AdminRecordRow';
import RecordOrderModal from './components/RecordOrderModal';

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
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<IRecordSubmission | null>(null);

  const { data, isLoading, isError, refetch } = useFetchAdminRecords({
    status,
    search: debouncedSearch,
    page,
  });
  const updateRecord = useUpdateRecord();
  const deleteRecord = useDeleteRecord();

  const handleSetStatus = async (record: IRecordSubmission, nextStatus: RecordSubmissionStatus) => {
    try {
      await updateRecord.mutateAsync({
        id: record.id,
        status: nextStatus,
      });
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRecord) return;
    try {
      await deleteRecord.mutateAsync(deletingRecord.id);
      setDeletingRecord(null);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const records = data?.content ?? [];
  const isBusy = updateRecord.isPending || deleteRecord.isPending;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <AdminFilterPills
          options={STATUS_FILTERS.map((filter) => ({
            key: filter ?? 'ALL',
            value: filter,
            label: filter
              ? t(`settings.recordStatus.${filter.toLowerCase()}`)
              : t('admin.filters.all'),
          }))}
          selected={status}
          onSelect={(next) => { setStatus(next); setPage(1); }}
        />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" leftIcon={<ArrowDownUp size={15} />} onClick={() => setOrderModalOpen(true)}>
            {t('admin.records.order.title')}
          </Button>
          <Button variant="primary" size="sm" leftIcon={<Plus size={15} />} onClick={() => setAddModalOpen(true)}>
            {t('admin.records.addAcceptedButton')}
          </Button>
        </div>
      </div>

      <SearchInput
        value={search}
        onChange={(value) => { setSearch(value); setPage(1); }}
        onClear={() => { setSearch(''); setPage(1); }}
        placeholder={t('admin.records.searchPlaceholder')}
        clearAriaLabel={t('leaderboard.clearSearch')}
      />

      <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-4">
        <SkeletonHandoff isLoading={isLoading} fallback={<AdminRowsSkeleton section="records" />}>
          {isError ? (
            <QueryError onRetry={() => void refetch()} />
          ) : records.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-gray">{t('admin.records.empty')}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {records.map((rec) => (
                <AdminRecordRow
                  key={rec.id}
                  record={rec}
                  isBusy={isBusy}
                  onApprove={() => void handleSetStatus(rec, RecordSubmissionStatus.ACCEPTED)}
                  onReject={() => void handleSetStatus(rec, RecordSubmissionStatus.REJECTED)}
                  onDelete={() => setDeletingRecord(rec)}
                />
              ))}
            </div>
          )}
        </SkeletonHandoff>
        <Pagination currentPage={page} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
      </Card>

      <AddAcceptedRecordModal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} />
      {orderModalOpen && <RecordOrderModal onClose={() => setOrderModalOpen(false)} />}
      <ConfirmModal
        isOpen={Boolean(deletingRecord)}
        title={t('admin.confirmDelete.recordTitle')}
        description={t('admin.confirmDelete.recordDescription', {
          player: deletingRecord?.holder.name ?? '',
          demon: deletingRecord?.demon.levelTitle ?? '',
        })}
        isLoading={deleteRecord.isPending}
        onClose={() => setDeletingRecord(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

export default AdminRecords;
