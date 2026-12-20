import { ExternalLink, UserCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Card from '../../../components/card/Card';
import QueryError from '../../../components/query-error/QueryError';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import Skeleton from '../../../components/skeleton/Skeleton';
import SkeletonHandoff from '../../../components/skeleton/SkeletonHandoff';
import { useFetchMyPlayerClaims } from '../../../hooks/players/useFetchMyPlayerClaims';
import { buildPlayerProfileRoute } from '../../../types';
import { formatPoints } from '../../../utils';
import ClaimPlayerPicker from './ClaimPlayerPicker';
import ClaimStatus from './ClaimStatus';

interface PlayerClaimCardProps {
  userId: string;
  canRequestPlayerClaim: boolean;
}

export default function PlayerClaimCard({
  userId,
  canRequestPlayerClaim,
}: PlayerClaimCardProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError, refetch } = useFetchMyPlayerClaims(userId);

  const linkedPlayer = data?.player ?? null;
  const pendingClaim = data?.pendingClaim ?? null;

  return (
    <Card variant="box" className="p-5 sm:p-6 flex flex-col">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-box-red border border-box-red-outline flex items-center justify-center shrink-0">
          <UserCheck size={18} className="text-red" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-white">
            {linkedPlayer
              ? t('settings.linkedPlayerTitle')
              : t('settings.claimTitle')}
          </h3>
          <p className="text-xs text-text-gray mt-1">
            {linkedPlayer
              ? t('settings.linkedPlayerDescription')
              : t('settings.claimDescription')}
          </p>
        </div>
      </div>

      <SkeletonHandoff isLoading={isLoading} fallback={<div className="pt-4"><Skeleton className="h-12 w-full" /></div>}>
        {isError ? (
          <div className="pt-4"><QueryError onRetry={() => void refetch()} /></div>
        ) : (
          <div className="pt-4 flex flex-col gap-4 empty:hidden">
            {linkedPlayer && (
              <div className="rounded-xl bg-content-box border border-box-outline px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <RegionFlag region={linkedPlayer.region} size="sm" />
                  <Link
                    to={buildPlayerProfileRoute(linkedPlayer.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-white hover:text-red transition-colors truncate"
                  >
                    <span className="truncate">{linkedPlayer.name}</span>
                    <ExternalLink size={13} className="shrink-0 text-red" />
                  </Link>
                </div>
                <span className="text-xs text-text-gray shrink-0 tabular-nums">
                  {linkedPlayer.position !== null ? `#${linkedPlayer.position} · ` : ''}
                  {formatPoints(linkedPlayer.points)} {t('common.pointsShort')}
                </span>
              </div>
            )}

            {pendingClaim && <ClaimStatus claim={pendingClaim} />}

            {canRequestPlayerClaim && !pendingClaim && (
              <ClaimPlayerPicker onSubmitted={() => void refetch()} />
            )}
          </div>
        )}
      </SkeletonHandoff>
    </Card>
  );
}
