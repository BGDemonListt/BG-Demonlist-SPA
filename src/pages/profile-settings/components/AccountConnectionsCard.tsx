import { useFetchMyPlayerClaims } from '../../../hooks/players/useFetchMyPlayerClaims';
import type { IPublicUser } from '../../../types';
import { cn } from '../../../utils';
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
  const { data: myClaims = [] } = useFetchMyPlayerClaims(user.id);
  const showClaimSection = canRequestPlayerClaim || myClaims.length > 0;

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-4',
        showClaimSection && 'lg:grid-cols-2',
      )}
    >
      <DiscordConnectionCard user={user} />

      {showClaimSection && (
        <PlayerClaimCard
          canRequestPlayerClaim={canRequestPlayerClaim}
          claims={myClaims}
        />
      )}
    </div>
  );
}

export default AccountConnectionsCard;
