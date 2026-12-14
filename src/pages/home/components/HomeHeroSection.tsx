import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import heroBg from '../../../assets/events/event-subterminal.png';
import { getButtonClasses } from '../../../components/button/buttonStyles';
import { RoutePage } from '../../../types';

interface HomeHeroSectionProps {
  playersCount: number;
  demonsCount: number;
  totalPoints: number;
}

export function HomeHeroSection({
  playersCount,
  demonsCount,
  totalPoints,
}: HomeHeroSectionProps) {
  const { t } = useTranslation();

  const stats = [
    {
      value: `${Math.max(50, playersCount)}+`,
      label: t('home.hero.stats.players'),
    },
    {
      value: `${Math.max(300, demonsCount)}+`,
      label: t('home.hero.stats.demons'),
    },
    {
      value: '500+',
      label: t('home.hero.stats.records'),
    },
    {
      value: `${Math.max(10000, Math.round(totalPoints))}+`,
      label: t('home.hero.stats.points'),
    },
  ];

  return (
    <section className="relative overflow-hidden border-b border-box-outline/60">
      {/* Ambient GD Gameplay Backdrop */}
      <img
        src={heroBg}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-45 scale-105 pointer-events-none select-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-gradient-to-b from-dark-bg/70 via-[#14141a]/65 to-dark-bg"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,rgba(249,19,62,0.12)_0%,transparent_65%)]"
      />

      <div className="bgdl-container relative z-10 pt-14 sm:pt-20 pb-10 sm:pb-14 flex flex-col items-center text-center">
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

        {/* 4 Stat Pills Row */}
        <div className="w-full max-w-5xl grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-12 sm:mt-16">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-box/95 border-2 border-box-outline px-4 py-4 sm:py-5 flex items-center justify-center gap-3 sm:gap-4 backdrop-blur-xs"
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
