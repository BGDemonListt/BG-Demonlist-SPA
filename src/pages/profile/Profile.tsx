import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router';
import { getButtonClasses } from '../../components/button/buttonStyles';
import Card from '../../components/card/Card';
import Skeleton from '../../components/skeleton/Skeleton';
import { useAuth } from '../../contexts/AuthContext';
import { useFetchPlayerDetails } from '../../hooks/players/useFetchPlayerDetails';
import { RoutePage } from '../../types';
import ProfileBadges from './components/ProfileBadges';
import ProfileCompletedDemons from './components/ProfileCompletedDemons';
import ProfileHeroBanner from './components/ProfileHeroBanner';
import ProfileStatsBar from './components/ProfileStatsBar';

export function Profile() {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { data: player, isLoading, isError } = useFetchPlayerDetails(id);

  if (isLoading) {
    return (
      <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-5">
        <Skeleton className="h-[168px] w-full rounded-2xl" />
        <Skeleton className="h-[108px] w-full rounded-2xl" />
        <Skeleton className="h-[58px] w-full rounded-xl" />
        <Skeleton className="h-[124px] w-full rounded-2xl" />
        <Skeleton className="h-[156px] w-full rounded-2xl" />
      </div>
    );
  }

  if (isError || !player) {
    return (
      <div className="bgdl-container py-12 sm:py-16">
        <Card
          variant="box"
          className="max-w-lg mx-auto p-8 sm:p-10 flex flex-col items-center text-center gap-4"
        >
          <h1 className="text-2xl font-semibold text-white">
            {t('profile.notFoundTitle')}
          </h1>
          <p className="text-sm text-text-gray">
            {t('profile.notFoundDescription')}
          </p>
          <Link
            to={RoutePage.LEADERBOARD}
            className={getButtonClasses('primary', 'md', 'mt-2')}
          >
            <ArrowLeft size={16} />
            <span>{t('profile.backToLeaderboard')}</span>
          </Link>
        </Card>
      </div>
    );
  }

  const isOwnProfile = Boolean(user?.playerId && user.playerId === player.id);

  return (
    <div className="bgdl-container py-7 sm:py-10 flex flex-col gap-6 sm:gap-7">
      <ProfileHeroBanner
        key={player.id}
        player={player}
        isOwnProfile={isOwnProfile}
      />
      <ProfileStatsBar player={player} />
      <ProfileBadges badges={player.badges ?? []} />
      <ProfileCompletedDemons
        key={player.id}
        completedDemons={player.completedDemons ?? []}
      />
    </div>
  );
}

export default Profile;
