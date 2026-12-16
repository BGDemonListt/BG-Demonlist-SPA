import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import Button from '../../../../components/button/Button';
import {
  buildPlayerProfileRoute,
  PlayerClaimStatus,
  type IPlayerClaimRequest,
} from '../../../../types';
import { cn, formatPoints } from '../../../../utils';

interface ClaimRowProps {
  claim: IPlayerClaimRequest;
  isBusy: boolean;
  onAccept: () => void;
  onReject: () => void;
}

const CLAIM_BADGE: Record<PlayerClaimStatus, string> = {
  [PlayerClaimStatus.PENDING]:
    'bg-[#2b2209] border-[#8c6b14]/70 text-[#eab308]',
  [PlayerClaimStatus.ACCEPTED]:
    'bg-[#0b2912] border-[#196127]/80 text-[#2ecc71]',
  [PlayerClaimStatus.REJECTED]: 'bg-[#2a0b10] border-red/50 text-red',
};

export function ClaimRow({
  claim,
  isBusy,
  onAccept,
  onReject,
}: ClaimRowProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-xl bg-content-box border border-box-outline/80 px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="min-w-0 flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={cn(
              'px-2.5 py-0.5 rounded-full border text-xs font-semibold',
              CLAIM_BADGE[claim.status],
            )}
          >
            {t(
              `settings.claimStatus.${claim.status === PlayerClaimStatus.ACCEPTED ? 'approved' : claim.status.toLowerCase()}`,
            )}
          </span>
          <span className="text-sm font-semibold text-white">
            {claim.requesterName}
          </span>
          <span className="text-xs text-text-gray">→</span>
          <Link
            to={buildPlayerProfileRoute(claim.player.id)}
            className="text-sm font-semibold text-red hover:underline"
          >
            {claim.player.name}
          </Link>
        </div>

        <p className="text-xs text-text-gray">
          {formatPoints(claim.player.points)} {t('leaderboard.pointsUnit')}
          {claim.player.position ? ` · #${claim.player.position}` : ''}
        </p>
      </div>

      {claim.status === PlayerClaimStatus.PENDING && (
        <div className="flex items-center gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            leftIcon={<Check size={14} />}
            onClick={onAccept}
            className="border-[#196127] text-[#2ecc71] hover:bg-[#0b2912] hover:text-[#2ecc71]"
          >
            {t('admin.actions.approve')}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isBusy}
            leftIcon={<X size={14} />}
            onClick={onReject}
          >
            {t('admin.actions.reject')}
          </Button>
        </div>
      )}
    </div>
  );
}

export default ClaimRow;
