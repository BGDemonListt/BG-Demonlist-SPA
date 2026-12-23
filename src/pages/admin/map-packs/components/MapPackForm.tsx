import { ArrowDown, ArrowUp, Check, Plus, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../../components/button/Button';
import TextInput from '../../../../components/form-inputs/TextInput';
import Pagination from '../../../../components/pagination/Pagination';
import QueryError from '../../../../components/query-error/QueryError';
import SearchInput from '../../../../components/search-input/SearchInput';
import SkeletonHandoff from '../../../../components/skeleton/SkeletonHandoff';
import SkeletonRows from '../../../../components/skeleton/SkeletonRows';
import { useFetchDemons } from '../../../../hooks/demons/useFetchDemons';
import { useSaveMapPack } from '../../../../hooks/map-packs/useMapPacks';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { RoutePage } from '../../../../types';
import type { IMapPack, IMapPackLevel, IMapPackTier } from '../../../../types/interfaces/map-pack.interface';
import { extractApiErrorMessage, formatPoints } from '../../../../utils';
import PackMark from '../../../map-packs/components/PackMark';
import TierBadge from '../../../map-packs/components/TierBadge';
import TierPicker from '../../../map-packs/components/TierPicker';

const MAX_LEVELS = 20;
const LEVEL_SEARCH_SIZE = 6;

export default function MapPackForm({ pack, onClose }: { pack?: IMapPack; onClose: () => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState(pack?.pack.name ?? '');
  const [tier, setTier] = useState<IMapPackTier | null>(pack?.pack.tier ?? null);
  const [levels, setLevels] = useState<IMapPackLevel[]>(pack?.levels ?? []);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');
  const searchTerm = useDebouncedValue(search.trim(), 250);
  const demons = useFetchDemons({ name: searchTerm, page, size: LEVEL_SEARCH_SIZE });
  const save = useSaveMapPack();
  const previewColor = tier?.color ?? '#9B9BA8';
  const bonusPoints = levels.reduce((sum, level) => sum + level.points, 0) * 0.1;

  const updateSearch = (next: string) => {
    setSearch(next);
    setPage(1);
  };

  const move = (from: number, to: number) => {
    setLevels((previous) => {
      const next = [...previous];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setServerError('');
    if (!name.trim() || !tier || levels.length < 3 || levels.length > MAX_LEVELS) return;
    try {
      await save.mutateAsync({ id: pack?.pack.id, request: {
        name: name.trim(), tierId: tier.id, demonIds: levels.map((level) => level.id),
      } });
      onClose();
    } catch (error) {
      setServerError(extractApiErrorMessage(error));
    }
  };

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-4">
          <TextInput name="packName" label={t('mapPacks.admin.name')} value={name} onChange={(event) => setName(event.target.value)}
            maxLength={100} error={submitted && !name.trim() ? t('mapPacks.admin.nameRequired') : undefined} />
          <TierPicker label={t('mapPacks.tiers.label')} emptyLabel={t('mapPacks.tiers.choose')}
            value={tier} onChange={setTier} required emptyContent={
              <Link to={RoutePage.ADMIN_MAP_PACKS + '?tab=tiers&create=1'} onClick={onClose}
                className="mt-2 inline-block text-sm font-medium text-red hover:underline">
                {t('mapPacks.tiers.createFirst')}
              </Link>
            } />
        </div>

        <div className="flex min-h-32 flex-col justify-center gap-3 rounded-2xl border border-box-outline p-4"
          style={{ backgroundImage: 'radial-gradient(ellipse at 0% 0%, color-mix(in srgb, ' + previewColor
            + ' 22%, transparent), transparent 80%)' }}>
          <span className="text-xs font-medium text-text-gray">{t('mapPacks.admin.preview')}</span>
          <div className="flex items-center gap-3">
            <PackMark color={previewColor} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="min-w-0 break-words font-semibold text-white">{name.trim() || t('mapPacks.admin.untitled')}</span>
                {tier && <TierBadge tier={tier} />}
              </div>
              <p className="mt-1 text-xs text-text-gray">
                {t('mapPacks.levelCount', { count: levels.length })}
                <span className="ml-2 text-green-300">{t('mapPacks.bonus', { points: formatPoints(bonusPoints) })}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-2 text-sm font-semibold text-white">{t('mapPacks.admin.findLevels')}</p>
          <SearchInput value={search} onChange={updateSearch} onClear={() => updateSearch('')}
            placeholder={t('demonList.searchPlaceholder')} clearAriaLabel={t('demonList.clearSearch')} />
          <SkeletonHandoff isLoading={demons.isLoading} fallback={
            <SkeletonRows count={LEVEL_SEARCH_SIZE} className="mt-2 grid gap-1" rowClassName="h-9" />
          }>
            {demons.data?.content.length ? (
              <ul className="mt-2 divide-y divide-box-outline">
                {demons.data.content.map((demon) => {
                  const selected = levels.some((level) => level.id === demon.id);
                  return (
                    <li key={demon.id}>
                      <button type="button" disabled={selected || levels.length >= MAX_LEVELS}
                        className="flex min-h-9 w-full items-center gap-2 rounded-md p-1.5 text-left text-sm text-white hover:bg-white/5 disabled:cursor-default disabled:text-text-gray"
                        aria-label={t('mapPacks.admin.addLevel', { name: demon.name })}
                        onClick={() => setLevels((previous) => [...previous, {
                          id: demon.id, name: demon.name, levelId: demon.levelId,
                          position: demon.position, points: demon.points,
                        }])}>
                        <span className="shrink-0 text-xs tabular-nums text-text-gray">#{demon.position}</span>
                        <span className="min-w-0 flex-1 truncate">{demon.name}</span>
                        {selected ? <Check size={15} className="text-green-300" aria-hidden="true" />
                          : <Plus size={15} aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : demons.isError ? <QueryError onRetry={() => void demons.refetch()} /> : (
              <p className="py-3 text-sm text-text-gray">{t('mapPacks.noResults')}</p>
            )}
          </SkeletonHandoff>
          <Pagination currentPage={page} totalPages={demons.data?.totalPages ?? 0} onPageChange={setPage} />
        </div>

        <div className="min-w-0">
          <div className="mb-2 flex items-center justify-between gap-2 text-sm">
            <p className="font-semibold text-white">{t('mapPacks.admin.selectedLevels')}</p>
            <span className="tabular-nums text-text-gray">{levels.length} / {MAX_LEVELS}</span>
          </div>
          <ol className="max-h-72 overflow-y-auto rounded-xl border border-box-outline bg-content-box px-2">
            {levels.map((level, index) => (
              <li key={level.id} className="flex min-h-10 items-center gap-2 border-b border-box-outline py-1 last:border-b-0">
                <span className="min-w-0 flex-1 break-words pl-1 text-sm text-white">{level.name}</span>
                <button type="button" aria-label={t('mapPacks.admin.moveUp', { name: level.name })}
                  onClick={() => move(index, index - 1)} disabled={index === 0} className="p-1 text-text-gray hover:text-white disabled:opacity-30">
                  <ArrowUp size={15} />
                </button>
                <button type="button" aria-label={t('mapPacks.admin.moveDown', { name: level.name })}
                  onClick={() => move(index, index + 1)} disabled={index === levels.length - 1}
                  className="p-1 text-text-gray hover:text-white disabled:opacity-30">
                  <ArrowDown size={15} />
                </button>
                <button type="button" aria-label={t('mapPacks.admin.removeLevel', { name: level.name })}
                  onClick={() => setLevels((previous) => previous.filter(({ id }) => id !== level.id))}
                  className="p-1 text-text-gray hover:text-red">
                  <X size={15} />
                </button>
              </li>
            ))}
          </ol>
          <p className={'mt-2 text-xs ' + (submitted && levels.length < 3 ? 'text-red' : 'text-text-gray')}>
            {t('mapPacks.admin.levelRange')}
          </p>
        </div>
      </div>

      {serverError && <p role="alert" className="text-sm text-red">{serverError}</p>}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onClose}>{t('settings.cancel')}</Button>
        <Button type="submit" variant="primary" size="sm" isLoading={save.isPending}>{t('settings.save')}</Button>
      </div>
    </form>
  );
}
