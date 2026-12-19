import type { IPublicUser } from '../../../types';
import DiscordConnectionCard from './DiscordConnectionCard';
import PlayerClaimCard from './PlayerClaimCard';
import PlayerLinkCard from './PlayerLinkCard';

interface AccountConnectionsCardProps {
  user: IPublicUser;
  canRequestPlayerClaim: boolean;
}

export function AccountConnectionsCard({
  user,
  canRequestPlayerClaim,
}: AccountConnectionsCardProps) {
  return (
    <div className="flex flex-col gap-4">
      <DiscordConnectionCard user={user} />

      <PlayerLinkCard user={user} />

      <PlayerClaimCard
        key={user.id}
        userId={user.id}
        canRequestPlayerClaim={canRequestPlayerClaim}
      />
    </div>
  );
}

export default AccountConnectionsCard;
