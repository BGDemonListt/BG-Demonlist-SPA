import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import ConfirmModal from '../../../components/confirm-modal/ConfirmModal';
import QueryError from '../../../components/query-error/QueryError';
import Skeleton from '../../../components/skeleton/Skeleton';
import SkillsetTagPill from '../../../components/skillset-tag-pill/SkillsetTagPill';
import { useDeleteSkillsetTag } from '../../../hooks/demons/useDeleteSkillsetTag';
import { useFetchSkillsetTags } from '../../../hooks/demons/useFetchSkillsetTags';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { ISkillsetTag } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import TagFormModal from './components/TagFormModal';

export function AdminTags() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const { data: tags = [], isLoading, isError, refetch } = useFetchSkillsetTags();
  const deleteTag = useDeleteSkillsetTag();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<ISkillsetTag | null>(null);
  const [deletingTag, setDeletingTag] = useState<ISkillsetTag | null>(null);

  const handleConfirmDelete = async () => {
    if (!deletingTag) return;
    try {
      await deleteTag.mutateAsync(deletingTag.id);
      emitToast(t('admin.tags.deletedToast'), 'info');
      setDeletingTag(null);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-text-gray">
          {t('admin.tags.subtitle', { count: tags.length })}
        </p>
        <Button
          type="button"
          variant="primary"
          size="sm"
          leftIcon={<Plus size={15} />}
          onClick={() => {
            setEditingTag(null);
            setModalOpen(true);
          }}
        >
          {t('admin.tags.addButton')}
        </Button>
      </div>

      <Card variant="box" className="p-4 sm:p-6">
        {isError ? (
          <QueryError onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-[60px] w-full rounded-xl" />
            ))}
          </div>
        ) : tags.length === 0 ? (
          <p className="py-10 text-center text-sm text-text-gray">{t('admin.tags.empty')}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {tags.map((tag) => (
              <div
                key={tag.id}
                className="rounded-xl bg-content-box border border-box-outline/80 px-4 py-3 flex items-center justify-between gap-3"
              >
                <SkillsetTagPill name={tag.name} />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={t('admin.actions.edit')}
                    onClick={() => {
                      setEditingTag(tag);
                      setModalOpen(true);
                    }}
                    className="p-2 rounded-lg text-text-gray hover:text-white hover:bg-highlight-box transition-colors cursor-pointer"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    disabled={deleteTag.isPending}
                    aria-label={t('admin.actions.delete')}
                    onClick={() => setDeletingTag(tag)}
                    className="p-2 rounded-lg text-text-gray hover:text-red hover:bg-box-red transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {modalOpen && (
        <TagFormModal
          key={editingTag?.id ?? 'new'}
          isOpen={modalOpen}
          editingTag={editingTag}
          onClose={() => {
            setModalOpen(false);
            setEditingTag(null);
          }}
        />
      )}
      <ConfirmModal
        isOpen={Boolean(deletingTag)}
        title={t('admin.confirmDelete.tagTitle')}
        description={t('admin.confirmDelete.tagDescription', {
          name: deletingTag?.name ?? '',
        })}
        isLoading={deleteTag.isPending}
        onClose={() => setDeletingTag(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}

export default AdminTags;
