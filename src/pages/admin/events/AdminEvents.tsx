import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import ConfirmModal from '../../../components/confirm-modal/ConfirmModal';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SearchInput from '../../../components/search-input/SearchInput';
import Skeleton from '../../../components/skeleton/Skeleton';
import { useFetchBadges } from '../../../hooks/badges/useFetchBadges';
import { useFetchDemonOptions } from '../../../hooks/demons/useFetchDemonOptions';
import { useDeleteEvent } from '../../../hooks/events/useDeleteEvent';
import { useFetchAdminEvents } from '../../../hooks/events/useFetchAdminEvents';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { ICommunityEvent } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AdminFilterPills from '../components/AdminFilterPills';
import AdminEventRow from './components/AdminEventRow';
import EventFormModal from './components/EventFormModal';

export function AdminEvents() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [activeFilter, setActiveFilter] = useState<boolean | null>(null);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ICommunityEvent | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<ICommunityEvent | null>(null);

  const { data, isLoading, isError, refetch } = useFetchAdminEvents({
    active: activeFilter,
    search: debouncedSearch,
    page,
  });
  const { data: demons = [] } = useFetchDemonOptions();
  const { data: badges = [] } = useFetchBadges();
  const deleteEvent = useDeleteEvent();

  const handleConfirmDelete = async () => {
    if (!deletingEvent) return;
    try {
      await deleteEvent.mutateAsync(deletingEvent.id);
      emitToast(t('admin.events.deletedToast'), 'info');
      setDeletingEvent(null);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const events = data?.content ?? [];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
        <AdminFilterPills
          options={[
            { key: 'ALL', value: null, label: t('admin.filters.all') },
            { key: 'ACTIVE', value: true, label: t('admin.events.active') },
            { key: 'INACTIVE', value: false, label: t('admin.events.inactive') },
          ]}
          selected={activeFilter}
          onSelect={(next) => { setActiveFilter(next); setPage(1); }}
        />
        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<Plus size={15} />}
          onClick={() => { setEditingEvent(null); setModalOpen(true); }}
        >
          {t('admin.events.addButton')}
        </Button>
      </div>

      <SearchInput
        value={search}
        onChange={(value) => { setSearch(value); setPage(1); }}
        onClear={() => { setSearch(''); setPage(1); }}
        placeholder={t('events.search')}
        clearAriaLabel={t('events.clearSearch')}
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
        ) : events.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-gray">{t('admin.events.empty')}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {events.map((event) => (
              <AdminEventRow
                key={event.id}
                event={event}
                demon={demons.find((d) => d.id === event.demonId)}
                badge={badges.find((b) => b.id === event.badgeId)}
                isBusy={deleteEvent.isPending}
                onEdit={() => {
                  setEditingEvent(event);
                  setModalOpen(true);
                }}
                onDelete={() => setDeletingEvent(event)}
              />
            ))}
          </div>
        )}
        <Pagination currentPage={page} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
      </Card>

      {modalOpen && (
        <EventFormModal
          key={editingEvent?.id ?? 'new'}
          isOpen={modalOpen}
          editingEvent={editingEvent}
          demons={demons}
          badges={badges}
          onClose={() => { setModalOpen(false); setEditingEvent(null); }}
        />
      )}
      <ConfirmModal
        isOpen={Boolean(deletingEvent)}
        title={t('admin.confirmDelete.eventTitle')}
        description={t('admin.confirmDelete.eventDescription', {
          title: deletingEvent?.titleEn ?? '',
        })}
        isLoading={deleteEvent.isPending}
        onClose={() => setDeletingEvent(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

export default AdminEvents;
