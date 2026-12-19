import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import Skeleton from '../../../components/skeleton/Skeleton';
import { RoutePage, type IStatsResponse } from '../../../types';
import { formatPoints } from '../../../utils';

const HERO_VIDEO_SRC = '/videos/home-hero-bg.mp4';
const HERO_POSTER_SRC = '/videos/home-hero-poster.jpg';

interface HomeHeroSectionProps {
  stats?: IStatsResponse;
  isStatsLoading: boolean;
}

export function HomeHeroSection({
  stats,
  isStatsLoading,
}: HomeHeroSectionProps) {
  const { t, i18n } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.pause();
      return;
    }
    video.defaultMuted = true;
    video.muted = true;
    void video.play().catch(() => {});
  }, []);

  const statItems = stats
    ? [
        {
          value: stats.totalPlayers.toLocaleString(i18n.language),
          label: t('home.hero.stats.players'),
        },
        {
          value: stats.totalDemons.toLocaleString(i18n.language),
          label: t('home.hero.stats.demons'),
        },
        {
          value: stats.totalAcceptedRecords.toLocaleString(i18n.language),
          label: t('home.hero.stats.records'),
        },
        {
          value: formatPoints(stats.totalPoints),
          label: t('home.hero.stats.points'),
        },
      ]
    : [];

  return (
    <section className="relative -mt-[88px] sm:-mt-[98px] overflow-hidden rounded-b-[24px]">
      <video
        ref={videoRef}
        src={HERO_VIDEO_SRC}
        poster={HERO_POSTER_SRC}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        disableRemotePlayback
        tabIndex={-1}
        aria-hidden="true"
        onEnded={(event) => {
          event.currentTarget.currentTime = 0;
          void event.currentTarget.play().catch(() => {});
        }}
        className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(20,20,26,0)_0%,rgba(20,20,26,0.7)_44.59%,rgba(20,20,26,0.95)_100%)]"
      />

      <div className="bgdl-container relative z-10 pt-[144px] sm:pt-[180px] lg:pt-[220px] pb-8 sm:pb-10 flex flex-col items-center text-center">
        <h1 className="text-white font-bold text-3xl sm:text-5xl lg:text-[62px] leading-[1.1] max-w-4xl tracking-tight">
          {t('home.hero.title')}
        </h1>

        <p className="text-text-gray text-sm sm:text-base max-w-xl mt-5 leading-relaxed">
          {t('home.hero.subtitle')}
        </p>

        <Link
          to={RoutePage.DEMON_LIST}
          className={getButtonClasses('primary', 'lg', 'mt-7')}
        >
          {t('home.hero.cta')}
        </Link>

        <div className="w-full max-w-5xl grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-12 sm:mt-16">
          {isStatsLoading
            ? Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-[68px] w-full rounded-xl" />
              ))
            : statItems.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl bg-box/95 border-2 border-box-outline px-4 py-4 sm:py-5 flex items-center justify-center gap-3 sm:gap-4 backdrop-blur-xs bgdl-skeleton-reveal"
                >
                  <span className="text-red font-semibold text-xl sm:text-2xl leading-none">
                    {stat.value}
                  </span>
                  <span className="text-white font-light text-xs sm:text-sm leading-tight">
                    {stat.label}
                  </span>
                </div>
              ))}
        </div>
      </div>
    </section>
  );
}

export default HomeHeroSection;
