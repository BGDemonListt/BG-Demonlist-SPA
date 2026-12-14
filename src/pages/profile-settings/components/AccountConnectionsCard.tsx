import { CheckCircle2, Clock, Link2, Unlink, UserCheck, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import Button from '../../../components/button/Button';
import Card from '../../../components/card/Card';
import { SelectInput } from '../../../components/form-inputs';
import { useDiscordLinkUrl } from '../../../hooks/auth/useDiscordLinkUrl';
import { useUnlinkDiscord } from '../../../hooks/auth/useUnlinkDiscord';
import { useCreatePlayerClaim } from '../../../hooks/players/useCreatePlayerClaim';
import { useFetchMyPlayerClaims } from '../../../hooks/players/useFetchMyPlayerClaims';
import { useFetchUnownedPlayers } from '../../../hooks/players/useFetchUnownedPlayers';
import { useToastNotification } from '../../../hooks/useToastNotification';
import { PlayerClaimStatus, type IPublicUser } from '../../../types';
import { cn, extractApiErrorMessage, wasErrorToasted } from '../../../utils';

interface AccountConnectionsCardProps {
  user: IPublicUser;
  canRequestPlayerClaim: boolean;
}

export function AccountConnectionsCard({
  user,
  canRequestPlayerClaim,
}: AccountConnectionsCardProps) {
  const { t } = useTranslation();
  const { emitToast } = useToastNotification();

  const discordLinkUrl = useDiscordLinkUrl();
  const unlinkDiscord = useUnlinkDiscord();

  const { data: myClaims = [] } = useFetchMyPlayerClaims(user.id);
  const showClaimSection = canRequestPlayerClaim || myClaims.length > 0;
  const { data: unownedPlayers = [] } = useFetchUnownedPlayers(
    canRequestPlayerClaim,
  );
  const createClaim = useCreatePlayerClaim();

  const [selectedPlayerId, setSelectedPlayerId] = useState('');

  const pendingClaim = myClaims.find(
    (c) => c.status === PlayerClaimStatus.PENDING,
  );
  const latestClaim = myClaims[0] ?? null;

  const handleLinkDiscord = async () => {
    try {
      const url = await discordLinkUrl.mutateAsync();
      window.location.assign(url);
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const handleUnlinkDiscord = async () => {
    try {
      await unlinkDiscord.mutateAsync();
      emitToast(t('settings.discordUnlinked'), 'info');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  const handleRequestClaim = async () => {
    if (!selectedPlayerId) return;
    try {
      await createClaim.mutateAsync(selectedPlayerId);
      setSelectedPlayerId('');
      emitToast(t('settings.claimSubmitted'), 'success');
    } catch (error) {
      if (!wasErrorToasted(error)) {
        emitToast(extractApiErrorMessage(error), 'error');
      }
    }
  };

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4',
        showClaimSection && 'lg:grid-cols-2',
      )}
    >
      {/* Discord Connection Card */}
      <Card
        variant="box"
        className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#5865F2]/15 border border-[#5865F2]/40 flex items-center justify-center shrink-0">
            <Link2 size={18} className="text-[#7984f5]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-white">
              {t('settings.discordTitle')}
            </h3>
            {user.discord ? (
              <p className="text-xs text-text-gray mt-1 truncate">
                {t('settings.discordLinkedAs', {
                  username: user.discord.username,
                })}
              </p>
            ) : (
              <p className="text-xs text-text-gray mt-1">
                {t('settings.discordDescription')}
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0">
          {user.discord ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={unlinkDiscord.isPending}
              onClick={handleUnlinkDiscord}
            >
              <Unlink size={14} />
              <span>{t('settings.unlinkDiscord')}</span>
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="sm"
              isLoading={discordLinkUrl.isPending}
              onClick={handleLinkDiscord}
            >
              <Link2 size={14} />
              <span>{t('settings.linkDiscord')}</span>
            </Button>
          )}
        </div>
      </Card>

      {/* Conditional Player Claim Card */}
      {showClaimSection && (
        <Card variant="box" className="p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-box-red border border-box-red-outline flex items-center justify-center shrink-0">
              <UserCheck size={18} className="text-red" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-white">
                {t('settings.claimTitle')}
              </h3>
              <p className="text-xs text-text-gray mt-1">
                {t('settings.claimDescription')}
              </p>
            </div>
          </div>

          {latestClaim && (
            <div
              className={cn(
                'rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs font-medium',
                latestClaim.status === PlayerClaimStatus.PENDING &&
                  'bg-[#2b220a] border-[#8c6b14]/60 text-[#eab308]',
                latestClaim.status === PlayerClaimStatus.ACCEPTED &&
                  'bg-[#0d2a14] border-[#1b5e20]/70 text-[#22c55e]',
                latestClaim.status === PlayerClaimStatus.REJECTED &&
                  'bg-[#2a0d12] border-red/40 text-red',
              )}
            >
              <span className="truncate">
                {t('settings.claimForPlayer', {
                  name: latestClaim.player.name,
                })}
              </span>
              <span className="inline-flex items-center gap-1.5 shrink-0">
                {latestClaim.status === PlayerClaimStatus.PENDING && (
                  <>
                    <Clock size={13} />
                    {t('settings.claimStatus.pending')}
                  </>
                )}
                {latestClaim.status === PlayerClaimStatus.ACCEPTED && (
                  <>
                    <CheckCircle2 size={13} />
                    {t('settings.claimStatus.approved')}
                  </>
                )}
                {latestClaim.status === PlayerClaimStatus.REJECTED && (
                  <>
                    <XCircle size={13} />
                    {t('settings.claimStatus.rejected')}
                  </>
                )}
              </span>
            </div>
          )}

          {canRequestPlayerClaim && !pendingClaim && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex-1 min-w-0">
                <SelectInput
                  value={selectedPlayerId}
                  onChange={(e) => setSelectedPlayerId(e.target.value)}
                  placeholder={t('settings.claimSelectPlaceholder')}
                  options={unownedPlayers.map((p) => ({
                    value: p.id,
                    label: `${p.name}${p.position ? ` (#${p.position})` : ''}`,
                  }))}
                />
              </div>
              <Button
                type="button"
                variant="primary"
                size="sm"
                disabled={!selectedPlayerId}
                isLoading={createClaim.isPending}
                onClick={handleRequestClaim}
                className="sm:h-[44px] shrink-0"
              >
                {t('settings.claimSubmit')}
              </Button>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

export default AccountConnectionsCard;
