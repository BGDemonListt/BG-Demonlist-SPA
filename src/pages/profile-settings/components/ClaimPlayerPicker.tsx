import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import {
  createRankedSortCriteria,
  SelectInput,
} from '../../../components/form-inputs';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import { useCreatePlayerClaim } from '../../../hooks/players/useCreatePlayerClaim';
import { useFetchClaimablePlayers } from '../../../hooks/players/useFetchClaimablePlayers';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../hooks/useToastNotification';
import type { IPlayerSummary } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';

export default function ClaimPlayerPicker({ onSubmitted }: { onSubmitted: () => void }) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [name, setName] = useState('');
  const debouncedName = useDebouncedValue(name, 250);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState('');
  const { data, isLoading, isPlaceholderData, isError, refetch } = useFetchClaimablePlayers({
    name: debouncedName,
    page,
  });
  const createClaim = useCreatePlayerClaim();

  const sortCriteria = useMemo(
    () =>
      createRankedSortCriteria<IPlayerSummary>(
        t,
        (meta) => meta?.position,
        (opt) => opt.meta?.name ?? opt.label,
      ),
    [t],
  );

  const playerOptions = useMemo(
    () =>
      (data?.content ?? []).map((player) => ({
        value: player.id,
        label: `${player.name}${player.position ? ` (#${player.position})` : ''}`,
        searchText: player.name,
        meta: player,
      })),
    [data],
  );

  const submit = async () => {
    try {
      await createClaim.mutateAsync(selectedId);
      setSelectedId('');
      onSubmitted();
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {isError ? (
        <QueryError onRetry={() => void refetch()} />
      ) : (
        <>
          <SelectInput<IPlayerSummary>
            value={selectedId}
            onValueChange={setSelectedId}
            onSearchChange={(val) => {
              setName(val);
              setPage(1);
              setSelectedId('');
            }}
            serverFiltered
            isLoading={isLoading || isPlaceholderData}
            isClearable
            ariaLabel={t('settings.claimSelectPlaceholder')}
            placeholder={t('settings.claimSelectPlaceholder')}
            sortCriteria={sortCriteria}
            options={playerOptions}
          />
          <Pagination
            currentPage={page}
            totalPages={data?.totalPages ?? 0}
            onPageChange={(next) => {
              setPage(next);
              setSelectedId('');
            }}
          />
          <Button
            size="sm"
            disabled={!selectedId || isPlaceholderData}
            isLoading={createClaim.isPending}
            onClick={submit}
          >
            {t('settings.claimSubmit')}
          </Button>
        </>
      )}
    </div>
  );
}
