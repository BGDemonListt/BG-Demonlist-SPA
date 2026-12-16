import { UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Card from '../../../components/card/Card';
import Pagination from '../../../components/pagination/Pagination';
import QueryError from '../../../components/query-error/QueryError';
import Skeleton from '../../../components/skeleton/Skeleton';
import { useFetchMyPlayerClaims } from '../../../hooks/players/useFetchMyPlayerClaims';
import { PlayerClaimStatus } from '../../../types';
import ClaimPlayerPicker from './ClaimPlayerPicker';
import ClaimStatus from './ClaimStatus';

interface PlayerClaimCardProps {
  userId: string;
  canRequestPlayerClaim: boolean;
}

export default function PlayerClaimCard({ userId, canRequestPlayerClaim }: PlayerClaimCardProps) {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useFetchMyPlayerClaims(userId, { page, size: 5 });
  const pending = useFetchMyPlayerClaims(userId, { status: PlayerClaimStatus.PENDING, size: 1 });

  return (
    <Card variant="box" className="p-5 sm:p-6 flex flex-col gap-4">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-box-red border border-box-red-outline flex items-center justify-center shrink-0">
          <UserCheck size={18} className="text-red" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-white">{t('settings.claimTitle')}</h3>
          <p className="text-xs text-text-gray mt-1">{t('settings.claimDescription')}</p>
        </div>
      </div>
      {isError || pending.isError ? <QueryError onRetry={() => { void refetch(); void pending.refetch(); }} /> : isLoading ? (
        <Skeleton className="h-12 w-full rounded-xl" />
      ) : (
        <>
          {data?.content.map((claim) => <ClaimStatus key={claim.id} claim={claim} />)}
          <Pagination currentPage={page} totalPages={data?.totalPages ?? 0} onPageChange={setPage} />
        </>
      )}
      {canRequestPlayerClaim && pending.data?.totalElements === 0 && <ClaimPlayerPicker onSubmitted={() => setPage(1)} />}
    </Card>
  );
}
