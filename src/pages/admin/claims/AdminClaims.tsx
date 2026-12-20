import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import SearchInput from '../../../components/search-input/SearchInput';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { AdminRowsSkeleton } from '../AdminSkeletons';
import { useDecidePlayerClaim } from '../../../hooks/players/useDecidePlayerClaim';
import { useFetchAdminClaims } from '../../../hooks/players/useFetchAdminClaims';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { PlayerClaimStatus } from '../../../types';
import { extractApiErrorMessage, wasErrorToasted } from '../../../utils';
import AdminFilterPills from '../components/AdminFilterPills';
import ClaimRow from './components/ClaimRow';
import CreatePlayerModal from './components/CreatePlayerModal';
import UnownedPlayersCard from './components/UnownedPlayersCard';

const STATUS_FILTERS: (PlayerClaimStatus | null)[] = [
  null,
  PlayerClaimStatus.PENDING,
  PlayerClaimStatus.ACCEPTED,
  PlayerClaimStatus.REJECTED,
];

export function AdminClaims() {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();
  const [status, setStatus] = useState<PlayerClaimStatus | null>(
    PlayerClaimStatus.PENDING,
  );
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useFetchAdminClaims({
    status,
    search: debouncedSearch,
    page,
  });
  const decideClaim = useDecidePlayerClaim();

  const handleDecision = async (
    id: string,
    decision: typeof PlayerClaimStatus.ACCEPTED | typeof PlayerClaimStatus.REJECTED,
  ) => {
    try {
      await decideClaim.mutateAsync({ id, status: decision });
    } catch (error) {
      if (!wasErrorToasted(error)) emitToast(extractApiErrorMessage(error), 'error');
    }
  };

  const claims = data?.content ?? [];

  return (
    <div className="flex flex-col gap-6">
      <AdminFilterPills
        options={STATUS_FILTERS.map((filter) => ({
          key: filter ?? 'ALL',
          value: filter,
          label: filter
            ? t(
                `settings.claimStatus.${filter === PlayerClaimStatus.ACCEPTED ? 'approved' : filter.toLowerCase()}`,
              )
            : t('admin.filters.all'),
        }))}
        selected={status}
        onSelect={(next) => {
          setStatus(next);
          setPage(1);
        }}
      />

      <SearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        onClear={() => {
          setSearch('');
          setPage(1);
        }}
        placeholder={t('admin.claims.searchPlaceholder')}
        clearAriaLabel={t('leaderboard.clearSearch')}
      />

      <Card variant="box" className="p-4 sm:p-6 flex flex-col gap-4">
        <SkeletonHandoff isLoading={isLoading} fallback={<AdminRowsSkeleton section="claims" />}>
          {isError ? (
            <QueryError onRetry={() => void refetch()} />
          ) : claims.length === 0 ? (
            <p className="py-10 text-center text-sm text-text-gray">{t('admin.claims.empty')}</p>
          ) : (
            <div className="flex flex-col gap-3">
              {claims.map((claim) => (
                <ClaimRow
                  key={claim.id}
                  claim={claim}
                  isBusy={decideClaim.isPending}
                  onAccept={() => void handleDecision(claim.id, PlayerClaimStatus.ACCEPTED)}
                  onReject={() => void handleDecision(claim.id, PlayerClaimStatus.REJECTED)}
                />
              ))}
            </div>
          )}
        </SkeletonHandoff>
        <Pagination currentPage={page} totalPages={data?.totalPages ?? 1} onPageChange={setPage} />
      </Card>

      <UnownedPlayersCard onCreateClick={() => setCreateOpen(true)} />
      <CreatePlayerModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}

export default AdminClaims;
