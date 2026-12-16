import type { IPublicUser } from '../../../types';
import DiscordConnectionCard from './DiscordConnectionCard';
import PlayerClaimCard from './PlayerClaimCard';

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

      <PlayerClaimCard
        key={user.id}
        userId={user.id}
        canRequestPlayerClaim={canRequestPlayerClaim}
      />
    </div>
  );
}

export default AccountConnectionsCard;
