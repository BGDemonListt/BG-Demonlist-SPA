import { ArrowDown, ArrowUp } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../../components/button/Button';
import { SelectInput } from '../../../../components/form-inputs';
import Modal from '../../../../components/modal/Modal';
import QueryError from '../../../../components/query-error/QueryError';
import Spinner from '../../../../components/spinner/Spinner';
import { useFetchDemonOptions } from '../../../../hooks/demons/useFetchDemonOptions';
import {
  type RecordOrderSnapshot, useFetchRecordOrder, useSaveRecordOrder,
} from '../../../../hooks/records/useRecordOrder';
import { extractApiErrorMessage } from '../../../../utils';
import { RecordOrderConflictError } from '../../../../utils/recordOrder';

const arrowClasses = 'flex size-10 shrink-0 items-center justify-center rounded-lg border border-box-outline '
  + 'text-text-gray transition-colors hover:bg-highlight-box hover:text-white focus-visible:outline-2 '
  + 'focus-visible:outline-red aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent';

export default function RecordOrderModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const [levelId, setLevelId] = useState<number | null>(null);
  const [draft, setDraft] = useState<RecordOrderSnapshot | null>(null);
  const [announcedMove, setAnnouncedMove] = useState('');
  const levels = useFetchDemonOptions();
  const order = useFetchRecordOrder(levelId);
  const save = useSaveRecordOrder(levelId);
  const snapshot = draft ?? order.data;
  const rows = useRef(new Map<string, HTMLLIElement>());
  const motion = useRef<{ id: string; top: number }[]>([]);
  const focusedArrow = useRef<HTMLButtonElement | null>(null);
  const stale = save.error instanceof RecordOrderConflictError
    || Boolean(draft && order.data && draft.revision !== order.data.revision);

  useLayoutEffect(() => {
    for (const { id, top } of motion.current) {
      const row = rows.current.get(id);
      if (!row) continue;
      row.getAnimations().forEach((animation) => animation.cancel());
      const delta = top - row.getBoundingClientRect().top;
      row.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], {
        duration: 180,
        easing: 'ease-out',
      });
    }
    motion.current = [];
    focusedArrow.current?.focus({ preventScroll: true });
    focusedArrow.current?.scrollIntoView({ block: 'nearest' });
    focusedArrow.current = null;
  }, [snapshot]);

  const move = (index: number, direction: -1 | 1, arrow: HTMLButtonElement) => {
    const next = index + direction;
    if (!snapshot || save.isPending || next < 0 || next >= snapshot.records.length) return;
    if (document.activeElement === arrow) focusedArrow.current = arrow;
    const records = [...snapshot.records];
    const moving = records[index];
    const neighbor = records[next];
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      motion.current = [moving.id, neighbor.id].flatMap((id) => {
        const row = rows.current.get(id);
        return row ? [{ id, top: row.getBoundingClientRect().top }] : [];
      });
    }
    records[index] = neighbor;
    records[next] = moving;
    setAnnouncedMove(t('admin.records.order.moved', { player: moving.playerName, position: next + 1 }));
    const matchesSaved = !stale && records.every((record, i) => record.id === order.data?.records[i]?.id);
    setDraft(matchesSaved ? null : { revision: snapshot.revision, records });
    if (!stale && save.isError) save.reset();
  };

  const discard = () => {
    setDraft(null);
    setAnnouncedMove('');
    save.reset();
    if (stale) void order.refetch();
  };

  const close = () => {
    if (save.isPending) return;
    if (!draft || window.confirm(t('admin.records.order.discardPrompt'))) onClose();
  };

  const submit = () => {
    if (!draft || stale || save.isPending) return;
    save.mutate(draft, {
      onSuccess: () => {
        setDraft(null);
        setAnnouncedMove('');
      },
    });
  };

  return (
    <Modal isOpen onClose={close} title={t('admin.records.order.title')} size="lg">
      <div className="flex flex-col gap-4">
        <SelectInput
          label={t('submitRecord.levelLabel')}
          placeholder={t('submitRecord.selectDemonPlaceholder')}
          value={levelId?.toString()}
          disabled={draft !== null || save.isPending}
          isLoading={levels.isPending}
          options={(levels.data ?? []).map((level) => ({
            value: String(level.levelId),
            label: `#${level.position} ${level.name}`,
            searchText: `${level.name} ${level.levelId} #${level.position}`,
          }))}
          onValueChange={(value) => {
            setLevelId(value ? Number(value) : null);
            setAnnouncedMove('');
            save.reset();
          }}
        />
        {levels.isError && <QueryError onRetry={() => void levels.refetch()} />}
        {levelId !== null && order.isFetching && !draft && (
          <div className="flex justify-center py-6">
            <Spinner />
          </div>
        )}
        {order.isError && !draft && (
          <>
            {order.error instanceof RecordOrderConflictError && (
              <p className="text-sm text-text-gray">{t('admin.records.order.conflict')}</p>
            )}
            <QueryError onRetry={() => void order.refetch()} />
          </>
        )}
        {snapshot && (draft || (!order.isError && !order.isFetching)) && (
          snapshot.records.length === 0 ? (
            <p className="py-4 text-center text-sm text-text-gray">{t('admin.records.order.empty')}</p>
          ) : (
            <ol className="flex max-h-[45vh] flex-col gap-2 overflow-y-auto p-1" aria-label={t('admin.records.order.title')}>
              {snapshot.records.map((record, index) => (
                <li
                  key={record.id}
                  ref={(element) => {
                    if (element) rows.current.set(record.id, element);
                    else rows.current.delete(record.id);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-box-outline bg-highlight-box p-2 sm:gap-3 sm:px-3"
                >
                  <span className="min-w-7 text-center text-sm tabular-nums text-text-gray">{index + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{record.playerName}</span>
                  <span className="text-sm tabular-nums text-text-gray">{record.progress}%</span>
                  <button
                    type="button"
                    aria-label={t('admin.records.order.up', { player: record.playerName })}
                    aria-disabled={index === 0 || save.isPending}
                    className={arrowClasses}
                    onClick={(event) => move(index, -1, event.currentTarget)}
                  ><ArrowUp size={18} aria-hidden /></button>
                  <button
                    type="button"
                    aria-label={t('admin.records.order.down', { player: record.playerName })}
                    aria-disabled={index === snapshot.records.length - 1 || save.isPending}
                    className={arrowClasses}
                    onClick={(event) => move(index, 1, event.currentTarget)}
                  ><ArrowDown size={18} aria-hidden /></button>
                </li>
              ))}
            </ol>
          )
        )}
        <span className="sr-only" role="status">{announcedMove}</span>
        {save.isSuccess && !draft && <p role="status" className="text-sm text-text-gray">{t('admin.records.order.saved')}</p>}
        {draft && (
          <div className="flex flex-col gap-3">
            {(stale || save.error) && (
              <p role="alert" className="text-sm text-red">
                {stale ? t('admin.records.order.conflict') : extractApiErrorMessage(save.error)}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-2">
              <Button variant="outline" size="sm" onClick={discard} disabled={save.isPending}>
                {t(stale ? 'admin.records.order.discardAndReload' : 'admin.records.order.discard')}
              </Button>
              <Button size="sm" onClick={submit} disabled={stale} isLoading={save.isPending}>
                {t('admin.records.order.save')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
