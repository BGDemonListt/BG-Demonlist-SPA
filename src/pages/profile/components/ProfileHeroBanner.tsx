import { Settings } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import RegionFlag from '../../../components/region-flag/RegionFlag';
import { RoutePage, type IPlayerDetails } from '../../../types';
import { getYouTubeThumbnailUrl } from '../../../utils';

interface ProfileHeroBannerProps {
  player: IPlayerDetails;
  isOwnProfile: boolean;
}

export function ProfileHeroBanner({
  player,
  isOwnProfile,
}: ProfileHeroBannerProps) {
  const { t } = useTranslation();
  const [failedUrls, setFailedUrls] = useState<string[]>([]);

  const candidates = player.hardestDemon
    ? [
        player.hardestDemon.thumbnailUrl || null,
        getYouTubeThumbnailUrl(player.hardestDemon.youtubeUrl, 'maxresdefault'),
        getYouTubeThumbnailUrl(player.hardestDemon.youtubeUrl, 'hqdefault'),
      ].filter(
        (url, idx, arr): url is string =>
          Boolean(url) && arr.indexOf(url) === idx,
      )
    : [];

  const imgSrc = candidates.find((url) => !failedUrls.includes(url)) ?? null;

  const handleImageError = () => {
    if (imgSrc && !failedUrls.includes(imgSrc)) {
      setFailedUrls((prev) => [...prev, imgSrc]);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border-2 border-box-outline bg-box min-h-[150px] sm:min-h-[172px] flex items-center justify-between gap-4 px-6 sm:px-9 py-6">
      {imgSrc && (
        <img
          src={imgSrc}
          alt={player.hardestDemon?.name ?? player.name}
          onError={handleImageError}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
        />
      )}

      {/* Dark gradient matching Figma profile hero readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#14141a]/95 via-[#14141a]/75 to-[#14141a]/35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#14141a]/15 via-transparent to-[#14141a]/85"
      />

      <div className="relative z-10 flex items-center gap-4 sm:gap-6 min-w-0">
        <RegionFlag
          region={player.region}
          size="lg"
          className="shadow-md border-box-outline"
        />
        <div className="min-w-0">
          <h1 className="text-white font-semibold text-2xl sm:text-4xl lg:text-[42px] leading-tight truncate">
            {player.name}
          </h1>
          {player.memberSinceYear && (
            <p className="text-xs sm:text-sm text-text-gray mt-1.5">
              {t('profile.memberSince')}{' '}
              <span className="text-red font-medium">
                {t('profile.memberSinceYear', { year: player.memberSinceYear })}
              </span>
            </p>
          )}
        </div>
      </div>

      {isOwnProfile && (
        <Link
          to={RoutePage.PROFILE_SETTINGS}
          className={getButtonClasses(
            'outline',
            'sm',
            'relative z-10 shrink-0 bg-box/85 backdrop-blur-xs',
          )}
        >
          <Settings size={15} />
          <span className="hidden sm:inline">{t('nav.settings')}</span>
        </Link>
      )}
    </div>
  );
}

export default ProfileHeroBanner;
