import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import ConfirmModal from '../../../components/confirm-modal/ConfirmModal';
import Modal from '../../../components/modal/Modal';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SearchInput from '../../../components/search-input/SearchInput';
import Skeleton from '../../../components/skeleton/Skeleton';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { useDeleteMapPack, useFetchMapPack, useFetchMapPacks } from '../../../hooks/map-packs/useMapPacks';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IMapPackSummary } from '../../../types/interfaces/map-pack.interface';
import { cn, extractApiErrorMessage, formatPoints, wasErrorToasted } from '../../../utils';
import PackMark from '../../map-packs/components/PackMark';
import TierBadge from '../../map-packs/components/TierBadge';
import { AdminRowsSkeleton } from '../AdminSkeletons';
import AdminMapPackTiers from './AdminMapPackTiers';
import MapPackForm from './components/MapPackForm';

export default function AdminMapPacks() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const showTiers = params.get('tab') === 'tiers';
  return (
    <div className="flex flex-col gap-5">
      <nav className="flex gap-2" aria-label={t('mapPacks.title')}>
        {[
          { isTiers: false, href: '?', label: t('mapPacks.title') },
          { isTiers: true, href: '?tab=tiers', label: t('mapPacks.tiers.title') },
        ].map(({ isTiers, href, label }) => (
          <Link key={href} to={href} aria-current={showTiers === isTiers ? 'page' : undefined}
            className={cn('rounded-lg border px-4 py-2 text-sm font-semibold',
              showTiers === isTiers ? 'border-box-red-outline bg-box-red text-red' : 'border-box-outline text-white')}>
            {label}
          </Link>
        ))}
      </nav>
      {showTiers ? <AdminMapPackTiers createOnOpen={params.has('create')}
        onCreateClose={() => setParams({ tab: 'tiers' }, { replace: true })} /> : <AdminMapPackList />}
    </div>
  );
}

function AdminMapPackList() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<{ id?: string } | null>(null);
  const [deleting, setDeleting] = useState<IMapPackSummary | null>(null);
  const searchTerm = useDebouncedValue(search.trim(), 250);
  const query = useFetchMapPacks(searchTerm, page, 20);
  const edit = useFetchMapPack(editor?.id ?? '', Boolean(editor?.id));
  const remove = useDeleteMapPack();

  const updateSearch = (next: string) => {
    setSearch(next);
    setPage(1);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await remove.mutateAsync(deleting.id);
      setDeleting(null);
      if (page > 1 && query.data?.content.length === 1) setPage(page - 1);
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchInput value={search} onChange={updateSearch} onClear={() => updateSearch('')}
          placeholder={t('mapPacks.search')} clearAriaLabel={t('mapPacks.clearSearch')} className="flex-1" />
        <Button type="button" variant="primary" size="md" leftIcon={<Plus size={16} />}
          className="h-14 shrink-0" onClick={() => setEditor({})}>{t('mapPacks.admin.add')}</Button>
      </div>

      <Card variant="box" className="p-4 sm:p-6">
        <SkeletonHandoff isLoading={query.isLoading} fallback={<AdminRowsSkeleton section="mapPacks" />}>
          {query.data?.content.length ? (
            <ul className="divide-y divide-box-outline">
              {query.data.content.map((pack) => (
                <li key={pack.id} className="flex min-h-[72px] items-center gap-3 py-2">
                  <PackMark color={pack.tier.color} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="min-w-0 break-words text-sm font-semibold text-white">{pack.name}</span>
                      <TierBadge tier={pack.tier} />
                    </div>
                    <p className="mt-0.5 text-xs text-text-gray">
                      {t('mapPacks.levelCount', { count: pack.levelCount })}
                      <span className="ml-2 text-green-300">{t('mapPacks.bonus', { points: formatPoints(pack.bonusPoints) })}</span>
                    </p>
                  </div>
                  <button type="button" onClick={() => setEditor({ id: pack.id })}
                    aria-label={t('mapPacks.admin.editNamed', { name: pack.name })}
                    className="cursor-pointer rounded-lg p-2 text-text-gray hover:bg-white/5 hover:text-white">
                    <Pencil size={17} />
                  </button>
                  <button type="button" onClick={() => setDeleting(pack)}
                    aria-label={t('mapPacks.admin.deleteNamed', { name: pack.name })}
                    className="cursor-pointer rounded-lg p-2 text-text-gray hover:bg-box-red hover:text-red">
                    <Trash2 size={17} />
                  </button>
                </li>
              ))}
            </ul>
          ) : query.isError ? <QueryError onRetry={() => void query.refetch()} /> : (
            <p className="py-10 text-center text-sm text-text-gray">{t(searchTerm ? 'mapPacks.noResults' : 'mapPacks.empty')}</p>
          )}
        </SkeletonHandoff>
        <Pagination currentPage={page} totalPages={query.data?.totalPages ?? 0} onPageChange={setPage} />
      </Card>

      {editor && (
        <Modal isOpen size="xl" title={t(editor.id ? 'mapPacks.admin.edit' : 'mapPacks.admin.add')} onClose={() => setEditor(null)}>
          <SkeletonHandoff isLoading={Boolean(editor.id) && edit.isLoading} fallback={<Skeleton className="h-80" />}>
            {editor.id && edit.isError ? <QueryError onRetry={() => void edit.refetch()} /> : (
              (!editor.id || edit.data) && <MapPackForm key={editor.id ?? 'new'} pack={edit.data} onClose={() => setEditor(null)} />
            )}
          </SkeletonHandoff>
        </Modal>
      )}
      <ConfirmModal isOpen={Boolean(deleting)} title={t('mapPacks.admin.delete')}
        description={t('mapPacks.admin.deleteDescription', { name: deleting?.name })}
        isLoading={remove.isPending} onClose={() => setDeleting(null)} onConfirm={() => void confirmDelete()} />
    </div>
  );
}
