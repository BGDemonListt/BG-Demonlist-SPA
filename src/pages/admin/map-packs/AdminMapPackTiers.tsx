import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import Modal from '../../../components/modal/Modal';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { useFetchMapPackTiers, useMutateMapPackTier } from '../../../hooks/map-packs/useMapPacks';
import type { IMapPackTier, IMapPackTierEntry, MapPackTierDirection } from '../../../types/interfaces/map-pack.interface';
import { extractApiErrorMessage } from '../../../utils';
import TierBadge from '../../map-packs/components/TierBadge';
import TierPicker from '../../map-packs/components/TierPicker';
import { AdminRowsSkeleton } from '../AdminSkeletons';
import MapPackTierForm from './components/MapPackTierForm';

const ICON_BUTTON = 'rounded-lg p-2 text-text-gray hover:bg-white/5 hover:text-white disabled:opacity-30';

export default function AdminMapPackTiers({ createOnOpen, onCreateClose }: { createOnOpen: boolean; onCreateClose: () => void }) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<{ tier?: IMapPackTier } | null>(createOnOpen ? {} : null);
  const [deleting, setDeleting] = useState<IMapPackTierEntry | null>(null);
  const [replacement, setReplacement] = useState<IMapPackTier | null>(null);
  const [error, setError] = useState('');
  const query = useFetchMapPackTiers(page);
  const mutation = useMutateMapPackTier();
  const entries = query.data?.content ?? [];

  const closeEditor = () => {
    setEditor(null);
    if (createOnOpen) onCreateClose();
  };

  const move = async (id: string, direction: MapPackTierDirection) => {
    setError('');
    try {
      await mutation.mutateAsync({ action: 'move', id, direction });
    } catch (failure) {
      setError(extractApiErrorMessage(failure));
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setError('');
    try {
      await mutation.mutateAsync({ action: 'delete', id: deleting.tier.id, replacementTierId: replacement?.id });
      setDeleting(null);
      if (page > 1 && entries.length === 1) setPage(page - 1);
    } catch (failure) {
      setError(extractApiErrorMessage(failure));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <Button type="button" variant="primary" size="md" leftIcon={<Plus size={16} />} onClick={() => setEditor({})}>
          {t('mapPacks.tiers.create')}
        </Button>
      </div>
      {error && !deleting && <p role="alert" className="text-sm text-red">{error}</p>}
      <Card variant="box" className="p-4 sm:p-6">
        <SkeletonHandoff isLoading={query.isLoading} fallback={<AdminRowsSkeleton section="mapPacks" />}>
          {query.isError ? <QueryError onRetry={() => void query.refetch()} /> : entries.length ? (
            <ul className="divide-y divide-box-outline">
              {entries.map(({ tier, packCount }, index) => {
                const offset = (page - 1) * (query.data?.size ?? 20);
                const busy = mutation.isPending || query.isPlaceholderData;
                return (
                  <li key={tier.id} className="flex min-h-[72px] flex-wrap items-center gap-2 py-2">
                    <div className="min-w-0 flex-1"><TierBadge tier={tier} /></div>
                    <span className="text-xs text-text-gray">{t('mapPacks.tiers.packCount', { count: packCount })}</span>
                    <button type="button" className={ICON_BUTTON} disabled={busy || offset + index === 0}
                      aria-label={t('mapPacks.admin.moveUp', { name: tier.name })} onClick={() => void move(tier.id, 'UP')}>
                      <ArrowUp size={16} />
                    </button>
                    <button type="button" className={ICON_BUTTON}
                      disabled={busy || offset + index + 1 >= (query.data?.totalElements ?? 0)}
                      aria-label={t('mapPacks.admin.moveDown', { name: tier.name })} onClick={() => void move(tier.id, 'DOWN')}>
                      <ArrowDown size={16} />
                    </button>
                    <button type="button" className={ICON_BUTTON} disabled={busy}
                      aria-label={t('mapPacks.admin.editNamed', { name: tier.name })} onClick={() => setEditor({ tier })}>
                      <Pencil size={16} />
                    </button>
                    <button type="button" className={ICON_BUTTON} disabled={busy}
                      aria-label={t('mapPacks.admin.deleteNamed', { name: tier.name })} onClick={() => {
                        setError(''); setReplacement(null); setDeleting({ tier, packCount });
                      }}>
                      <Trash2 size={16} />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <p className="py-8 text-center text-sm text-text-gray">{t('mapPacks.tiers.empty')}</p>}
        </SkeletonHandoff>
        <Pagination currentPage={page} totalPages={query.data?.totalPages ?? 0} onPageChange={setPage} />
      </Card>
      {editor && (
        <Modal isOpen title={t(editor.tier ? 'mapPacks.tiers.edit' : 'mapPacks.tiers.create')} onClose={closeEditor}>
          <MapPackTierForm key={editor.tier?.id ?? 'new'} tier={editor.tier} onClose={closeEditor} />
        </Modal>
      )}
      {deleting && (
        <Modal isOpen title={t('mapPacks.tiers.delete')} onClose={() => { setError(''); setDeleting(null); }}>
          <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); void remove(); }}>
            <p className="text-sm text-text-gray">
              {t('mapPacks.tiers.deleteDescription', { name: deleting.tier.name, count: deleting.packCount })}
            </p>
            {(deleting.packCount > 0 || error) && (
              <TierPicker label={t('mapPacks.tiers.replacement')} emptyLabel={t('mapPacks.tiers.choose')}
                excludedId={deleting.tier.id} value={replacement} onChange={setReplacement} required
                emptyContent={<p className="mt-2 text-sm text-text-gray">{t('mapPacks.tiers.noReplacement')}</p>} />
            )}
            {error && <p role="alert" className="text-sm text-red">{error}</p>}
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" size="sm" onClick={() => { setError(''); setDeleting(null); }}>
                {t('settings.cancel')}
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={mutation.isPending}>
                {t('mapPacks.tiers.delete')}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
