import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import ConfirmModal from '../../../components/confirm-modal/ConfirmModal';
import QueryError from '../../../components/query-error/QueryError';
import Skeleton from '../../../components/skeleton/Skeleton';
import { useDeleteBadge } from '../../../hooks/badges/useDeleteBadge';
import { useFetchBadges } from '../../../hooks/badges/useFetchBadges';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IBadge } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AdminBadgeCard from './components/AdminBadgeCard';
import BadgeFormModal from './components/BadgeFormModal';
import BadgePlayersModal from './components/BadgePlayersModal';

export function AdminBadges() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const { data: badges = [], isLoading, isError, refetch } = useFetchBadges();
  const deleteBadge = useDeleteBadge();

  const [formOpen, setFormOpen] = useState(false);
  const [editingBadge, setEditingBadge] = useState<IBadge | null>(null);
  const [assigningBadge, setAssigningBadge] = useState<IBadge | null>(null);
  const [deletingBadge, setDeletingBadge] = useState<IBadge | null>(null);

  const handleConfirmDelete = async () => {
    if (!deletingBadge) return;
    try {
      await deleteBadge.mutateAsync(deletingBadge.id);
      emitToast(t('admin.badges.deletedToast'), 'info');
      setDeletingBadge(null);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-text-gray">
          {t('admin.badges.subtitle', { count: badges.length })}
        </p>
        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<Plus size={15} />}
          onClick={() => {
            setEditingBadge(null);
            setFormOpen(true);
          }}
        >
          {t('admin.badges.addButton')}
        </Button>
      </div>

      <Card variant="box" className="p-4 sm:p-6">
        {isError ? (
          <QueryError onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[88px] w-full rounded-xl" />
            ))}
          </div>
        ) : badges.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-gray">{t('admin.badges.empty')}</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {badges.map((badge) => (
              <AdminBadgeCard
                key={badge.id}
                badge={badge}
                isBusy={deleteBadge.isPending}
                onManagePlayers={() => setAssigningBadge(badge)}
                onEdit={() => {
                  setEditingBadge(badge);
                  setFormOpen(true);
                }}
                onDelete={() => setDeletingBadge(badge)}
              />
            ))}
          </div>
        )}
      </Card>

      {formOpen && (
        <BadgeFormModal
          key={editingBadge?.id ?? 'new'}
          isOpen={formOpen}
          editingBadge={editingBadge}
          onClose={() => {
            setFormOpen(false);
            setEditingBadge(null);
          }}
        />
      )}
      <BadgePlayersModal
        key={assigningBadge?.id ?? 'none'}
        badge={assigningBadge}
        onClose={() => setAssigningBadge(null)}
      />
      <ConfirmModal
        isOpen={Boolean(deletingBadge)}
        title={t('admin.confirmDelete.badgeTitle')}
        description={t('admin.confirmDelete.badgeDescription', {
          name: deletingBadge?.name ?? '',
        })}
        isLoading={deleteBadge.isPending}
        onClose={() => setDeletingBadge(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

export default AdminBadges;
