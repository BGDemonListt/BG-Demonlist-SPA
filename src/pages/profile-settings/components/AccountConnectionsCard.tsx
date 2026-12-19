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
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <DiscordConnectionCard user={user} />

      <PlayerLinkCard user={user} />

      <div className={user.playerId ? 'lg:col-span-2' : undefined}>
        <PlayerClaimCard
          key={user.id}
          userId={user.id}
          canRequestPlayerClaim={canRequestPlayerClaim}
        />
      </div>
    </div>
  );
}

export default AccountConnectionsCard;
