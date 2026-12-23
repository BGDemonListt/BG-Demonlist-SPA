import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import ConfirmModal from '../../../components/confirm-modal/ConfirmModal';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SearchInput from '../../../components/search-input/SearchInput';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { AdminRowsSkeleton } from '../AdminSkeletons';
import { useDeleteDemon } from '../../../hooks/demons/useDeleteDemon';
import { useFetchDemonByLevelId } from '../../../hooks/demons/useFetchDemonByLevelId';
import { useFetchDemons } from '../../../hooks/demons/useFetchDemons';
import { useToggleDemonThumbnail } from '../../../hooks/demons/useToggleDemonThumbnail';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IDemonSummary } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AdminDemonRow from './components/AdminDemonRow';
import DemonFormModal from './components/DemonFormModal';

export function AdminDemons() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [editLevelId, setEditLevelId] = useState<number | undefined>(undefined);
  const [deletingDemon, setDeletingDemon] = useState<IDemonSummary | null>(null);
  const [deleteError, setDeleteError] = useState('');

  const { data, isLoading, isError, refetch } = useFetchDemons({
    name: debouncedSearch,
    page,
    size: 20,
  });
  const {
    data: editingDetails,
    isFetching: isLoadingDetails,
    isError: isDetailsError,
    error: detailsError,
    refetch: refetchDetails,
  } = useFetchDemonByLevelId(editLevelId);
  const deleteDemon = useDeleteDemon();
  const toggleThumbnail = useToggleDemonThumbnail();

  useEffect(() => {
    if (isDetailsError && editLevelId !== undefined && !wasErrorToasted(detailsError)) {
      emitToast(extractApiErrorMessage(detailsError), 'error');
    }
  }, [isDetailsError, detailsError, editLevelId, emitToast]);

  const handleToggleThumbnail = async (levelId: number, enabled: boolean) => {
    try {
      await toggleThumbnail.mutateAsync({ levelId, enabled });
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingDemon) return;
    setDeleteError('');
    try {
      await deleteDemon.mutateAsync(deletingDemon.id);
      setDeletingDemon(null);
    } catch (error) {
      setDeleteError(extractApiErrorMessage(error));
    }
  };

  const demons = data?.content ?? [];
  const isModalOpen =
    createOpen || (editLevelId !== undefined && Boolean(editingDetails) && !isLoadingDetails);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
        <SearchInput
          value={search}
          onChange={(val) => { setSearch(val); setPage(1); }}
          onClear={() => { setSearch(''); setPage(1); }}
          placeholder={t('demonList.searchPlaceholder')}
          clearAriaLabel={t('demonList.clearSearch')}
          className="flex-1"
        />
        <Button
          type="button"
          variant="primary"
          size="md"
          leftIcon={<Plus size={16} />}
          onClick={() => { setEditLevelId(undefined); setCreateOpen(true); }}
          className="h-[56px] shrink-0"
        >
          {t('admin.demons.addButton')}
        </Button>
      </div>

      <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-4">
        <SkeletonHandoff isLoading={isLoading} fallback={<AdminRowsSkeleton section="demons" />}>
          {isError ? (
            <QueryError onRetry={() => void refetch()} />
          ) : demons.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-gray">{t('demonList.emptyTitle')}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {demons.map((demon) => (
                <AdminDemonRow
                  key={demon.id}
                  demon={demon}
                  isBusy={deleteDemon.isPending || toggleThumbnail.isPending}
                  onEdit={() => {
                    setCreateOpen(false);
                    if (editLevelId === demon.levelId) {
                      void refetchDetails();
                    } else {
                      setEditLevelId(demon.levelId);
                    }
                  }}
                  onToggleThumbnail={() =>
                    void handleToggleThumbnail(demon.levelId, !demon.overrideThumbnailEnabled)
                  }
                  onDelete={() => {
                    setDeleteError('');
                    setDeletingDemon(demon);
                  }}
                />
              ))}
            </div>
          )}
        </SkeletonHandoff>
        <Pagination currentPage={page} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
      </Card>

      {isModalOpen && (
        <DemonFormModal
          key={editingDetails?.id ?? 'new'}
          isOpen={isModalOpen}
          editingDemon={createOpen ? null : editingDetails ?? null}
          onClose={() => { setCreateOpen(false); setEditLevelId(undefined); }}
        />
      )}
      <ConfirmModal
        isOpen={Boolean(deletingDemon)}
        title={t('admin.confirmDelete.demonTitle')}
        description={t('admin.confirmDelete.demonDescription', {
          name: deletingDemon?.name ?? '',
        })}
        error={deleteError}
        isLoading={deleteDemon.isPending}
        onClose={() => setDeletingDemon(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

export default AdminDemons;
