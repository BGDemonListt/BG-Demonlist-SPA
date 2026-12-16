import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PlayerClaimStatus, type IPlayerClaimRequest } from '../../../types';
import { cn } from '../../../utils';

export default function ClaimStatus({ claim }: { claim: IPlayerClaimRequest }) {
  const { t } = useTranslation();
  const pending = claim.status === PlayerClaimStatus.PENDING;
  const accepted = claim.status === PlayerClaimStatus.ACCEPTED;
  const Icon = pending ? Clock : accepted ? CheckCircle2 : XCircle;
  return (
    <div className={cn(
      'rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-medium',
      pending ? 'bg-[#2b220a] border-[#8c6b14]/60 text-[#eab308]' :
        accepted ? 'bg-[#0d2a14] border-[#1b5e20]/70 text-[#22c55e]' : 'bg-[#2a0d12] border-red/40 text-red',
    )}>
      <span className="truncate">{t('settings.claimForPlayer', { name: claim.player.name })}</span>
      <span className="inline-flex items-center gap-1.5 shrink-0">
        <Icon size={13} />
        {t(`settings.claimStatus.${pending ? 'pending' : accepted ? 'approved' : 'rejected'}`)}
      </span>
    </div>
  );
}
