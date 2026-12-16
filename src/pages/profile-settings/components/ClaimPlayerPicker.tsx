import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import { SelectInput, TextInput } from '../../../components/form-inputs';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import { useCreatePlayerClaim } from '../../../hooks/players/useCreatePlayerClaim';
import { useFetchClaimablePlayers } from '../../../hooks/players/useFetchClaimablePlayers';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';

export default function ClaimPlayerPicker({ onSubmitted }: { onSubmitted: () => void }) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [name, setName] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState('');
  const { data, isLoading, isPlaceholderData, isError, refetch } = useFetchClaimablePlayers({ name, page });
  const createClaim = useCreatePlayerClaim();

  const submit = async () => {
    try {
      await createClaim.mutateAsync(selectedId);
      setSelectedId('');
      onSubmitted();
      emitToast(t('settings.claimSubmitted'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <TextInput value={name} onChange={(event) => {
        setName(event.target.value);
        setPage(1);
        setSelectedId('');
      }} placeholder={t('settings.claimSearch')} aria-label={t('settings.claimSearch')} />
      {isError ? <QueryError onRetry={() => void refetch()} /> : (
        <>
          <SelectInput value={selectedId} onChange={(event) => setSelectedId(event.target.value)}
            aria-label={t('settings.claimSelectPlaceholder')}
            placeholder={t('settings.claimSelectPlaceholder')}
            disabled={isLoading || isPlaceholderData}
            options={(data?.content ?? []).map((player) => ({
              value: player.id, label: `${player.name}${player.position ? ` (#${player.position})` : ''}`,
            }))} />
          <Pagination currentPage={page} totalPages={data?.totalPages ?? 0} onPageChange={(next) => {
            setPage(next);
            setSelectedId('');
          }} />
          <Button size="sm" disabled={!selectedId || isPlaceholderData} isLoading={createClaim.isPending} onClick={submit}>
            {t('settings.claimSubmit')}
          </Button>
        </>
      )}
    </div>
  );
}
